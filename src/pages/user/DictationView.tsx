import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Breadcrumb,
  Button,
  Card,
  Divider,
  Flex,
  Input,
  Modal,
  Popover,
  Progress,
  Segmented,
  Select,
  Slider,
  Space,
  Switch,
  Tag,
  Typography,
  message,
} from "antd";
import {
  BookOutlined,
  CheckCircleFilled,
  CustomerServiceOutlined,
  EditOutlined,
  FieldTimeOutlined,
  FormOutlined,
  HomeOutlined,
  LeftOutlined,
  PauseCircleOutlined,
  PlayCircleOutlined,
  QuestionCircleOutlined,
  RedoOutlined,
  RightOutlined,
  SettingOutlined,
  SoundOutlined,
} from "@ant-design/icons";
import { DICTATION_MODULE, ORTHOGRAPHE_TOPIC } from "../../gameCatalog";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import {
  dictationTextWordCountForClasse,
  getClassicDictationText,
  glossaryForDictationParagraphs,
  listClassicDictationTextsForClasse,
  plainDictationExpected,
  type DictationParagraph,
  type DictationText,
} from "../../dictation/classicDictationCorpus";
import {
  countDictationWords,
  dictationProfileForClasse,
  sliceDictationForClasse,
  wordsInRangeLabel,
} from "../../dictation/dictationYearBands";
import {
  DEFAULT_DICTATION_CORRECTION_RULES,
  loadDictationCorrectionRules,
  mergeDictationCorrectionRules,
  saveDictationCorrectionRules,
} from "../../dictation/dictationGradeSettings";
import {
  DICTATION_ERROR_KIND_LABELS,
  type DictationErrorKind,
} from "../../dictation/classifyDictationError";
import {
  gradeDictation,
  type DictationWordDiff,
} from "../../dictation/gradeDictation";
import { gradeAnswer } from "../../play/answerGrading";
import {
  clampAdvanceMode,
  clampPause,
  clampRate,
  clampRepeatPause,
  clampRepeats,
  defaultRepeatPauseMs,
  defaultSentencePauseMs,
  expandPunctuationForSpeech,
  applySpeechPronunciations,
  formatPauseDuration,
  handwritingPauseHint,
  loadDictationSpeechSettings,
  resolveEdgeDictationVoiceId,
  REPEAT_PAUSE_MAX_MS,
  REPEAT_PAUSE_MIN_MS,
  REPEAT_PAUSE_STEP_MS,
  saveDictationSpeechSettings,
  SENTENCE_PAUSE_MAX_MS,
  SENTENCE_PAUSE_MIN_MS,
  SENTENCE_PAUSE_STEP_MS,
  speechRateLabel,
  splitDictationSentences,
  type DictationAdvanceMode,
  type DictationSpeechSettings,
} from "../../dictation/dictationSpeech";
import { EDGE_DICTATION_VOICES } from "../../dictation/edgeVoices";
import {
  fetchDictationEdgeTtsMp3,
  playDictationMp3Blob,
} from "../../api/dictationTts";
import {
  CLASSIC_DIFFICULTY_LABELS,
  CLASSIC_DIFFICULTY_ORDER,
  type ClassicTextDifficulty,
} from "../../frenchClassic/difficulty";
import type { CorrectionRules } from "../../api/types";
import {
  getPracticeScoreFeedback,
  practiceScoreRingColor,
} from "../../conjugation/practiceScoreFeedback";
import { orthographeHubSearchParams } from "./dictationNav";

type Phase = "setup" | "play" | "score";

/** Préparation = recopier le texte ; Dictée = écouter et écrire. */
export type DictationModality = "preparation" | "dictee";

export function DictationView() {
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ??
    selection?.groupe.label;

  const classeProfile = useMemo(
    () => dictationProfileForClasse(selection?.classe.key),
    [selection?.classe.key],
  );
  /** 20 texts for the selected année (difficulty band of that class). */
  const catalog = useMemo(
    () => listClassicDictationTextsForClasse(selection?.classe.key),
    [selection?.classe.key],
  );
  const catalogByDifficulty = useMemo(() => {
    const groups: Record<ClassicTextDifficulty, typeof catalog> = {
      facile: [],
      moyen: [],
      difficile: [],
    };
    for (const item of catalog) groups[item.difficulty].push(item);
    return groups;
  }, [catalog]);

  const [phase, setPhase] = useState<Phase>("setup");
  const [setupStep, setSetupStep] = useState(0);
  const [modality, setModality] = useState<DictationModality>("preparation");
  const [textId, setTextId] = useState<string | null>(null);

  const [activeText, setActiveText] = useState<DictationText | null>(null);
  const [paragraphs, setParagraphs] = useState<DictationParagraph[]>([]);
  const [answer, setAnswer] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [correctWords, setCorrectWords] = useState(0);
  const [totalWords, setTotalWords] = useState(0);
  const [answerDiffs, setAnswerDiffs] = useState<DictationWordDiff[]>([]);
  /** Token edits while correcting red words (aligned to last `answerDiffs`). */
  const [correctionTokens, setCorrectionTokens] = useState<string[]>([]);
  const [speaking, setSpeaking] = useState(false);
  /** 1 = lecture continue · 2 = lecture contrôlée (phrases + options) */
  const [listenStep, setListenStep] = useState<1 | 2>(1);
  const [speechMode, setSpeechMode] = useState<
    "idle" | "continuous" | "controlled"
  >("idle");
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [sentenceTotal, setSentenceTotal] = useState(0);
  const [repeatIndex, setRepeatIndex] = useState(0);
  /** 0-based — phrase sélectionnée dans le navigateur (étape 2). */
  const [navSentenceIndex, setNavSentenceIndex] = useState(0);
  const [speechSettings, setSpeechSettings] = useState<DictationSpeechSettings>(
    () => loadDictationSpeechSettings(undefined),
  );

  const [correctionRules, setCorrectionRules] = useState<CorrectionRules>(() =>
    loadDictationCorrectionRules(),
  );
  const [settingsOpen, setSettingsOpen] = useState(false);

  const answerRef = useRef<HTMLTextAreaElement | null>(null);
  const speechStopRef = useRef(false);
  const pauseTimerRef = useRef<number | null>(null);
  const speakAbortRef = useRef<AbortController | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speakControlledRef = useRef<
    (opts?: { replayOnce?: boolean; fromIndex?: number }) => void
  >(() => {});
  const goToSentenceRef = useRef<(index: number) => void>(() => {});
  const navSentenceIndexRef = useRef(0);
  const playSentencesLenRef = useRef(0);

  const expectedPlain = useMemo(
    () => plainDictationExpected(paragraphs),
    [paragraphs],
  );
  const playSentences = useMemo(
    () => splitDictationSentences(expectedPlain.trim()),
    [expectedPlain],
  );
  const activeGlossary = useMemo(
    () =>
      activeText ? glossaryForDictationParagraphs(activeText, paragraphs) : [],
    [activeText, paragraphs],
  );

  useEffect(() => {
    setNavSentenceIndex(0);
  }, [expectedPlain]);

  useEffect(() => {
    if (playSentences.length === 0) {
      setNavSentenceIndex(0);
      return;
    }
    setNavSentenceIndex((prev) => Math.min(prev, playSentences.length - 1));
  }, [playSentences.length]);

  useEffect(() => {
    const preferred =
      catalog.find((t) => t.difficulty === classeProfile.difficulty) ??
      catalog[0] ??
      null;
    setTextId((prev) => {
      if (prev && catalog.some((t) => t.id === prev)) return prev;
      return preferred?.id ?? null;
    });
  }, [catalog, classeProfile.difficulty]);

  /** Migrate legacy short pauses + seed classe-aware defaults once settings are too short. */
  useEffect(() => {
    const classeKey = selection?.classe.key;
    setSpeechSettings((prev) => {
      const needsSentence = prev.pauseMs < SENTENCE_PAUSE_MIN_MS;
      const needsRepeat = prev.repeatPauseMs < REPEAT_PAUSE_MIN_MS;
      if (!needsSentence && !needsRepeat) return prev;
      const next: DictationSpeechSettings = {
        ...prev,
        pauseMs: needsSentence
          ? defaultSentencePauseMs(classeKey)
          : clampPause(prev.pauseMs),
        repeatPauseMs: needsRepeat
          ? defaultRepeatPauseMs(classeKey)
          : clampRepeatPause(prev.repeatPauseMs),
      };
      saveDictationSpeechSettings(next);
      return next;
    });
  }, [selection?.classe.key]);

  const scorePercent =
    totalWords > 0 ? Math.round((100 * correctWords) / totalWords) : 0;
  const scoreFeedback = useMemo(
    () =>
      getPracticeScoreFeedback(
        correctWords,
        totalWords,
        correctWords * 17 + totalWords * 3,
      ),
    [correctWords, totalWords],
  );

  const difficultyTagColor = (d: ClassicTextDifficulty) => {
    if (d === "facile") return "success";
    if (d === "moyen") return "warning";
    return "error";
  };

  const patchCorrectionRules = (patch: Partial<CorrectionRules>) => {
    setCorrectionRules((prev) => {
      const next = mergeDictationCorrectionRules({ ...prev, ...patch });
      saveDictationCorrectionRules(next);
      return next;
    });
  };

  const resetCorrectionRules = () => {
    const next = { ...DEFAULT_DICTATION_CORRECTION_RULES };
    setCorrectionRules(next);
    saveDictationCorrectionRules(next);
    message.success("Règles de correction réinitialisées");
  };

  useEffect(() => {
    return () => {
      speechStopRef.current = true;
      speakAbortRef.current?.abort();
      speakAbortRef.current = null;
      if (pauseTimerRef.current != null) {
        window.clearTimeout(pauseTimerRef.current);
        pauseTimerRef.current = null;
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const updateSpeechSettings = (patch: Partial<DictationSpeechSettings>) => {
    setSpeechSettings((prev) => {
      const next: DictationSpeechSettings = {
        voiceName: patch.voiceName ?? prev.voiceName,
        rate: patch.rate != null ? clampRate(patch.rate) : prev.rate,
        pauseMs:
          patch.pauseMs != null ? clampPause(patch.pauseMs) : prev.pauseMs,
        repeatPauseMs:
          patch.repeatPauseMs != null
            ? clampRepeatPause(patch.repeatPauseMs)
            : prev.repeatPauseMs,
        repeats:
          patch.repeats != null ? clampRepeats(patch.repeats) : prev.repeats,
        advanceMode:
          patch.advanceMode != null
            ? clampAdvanceMode(patch.advanceMode)
            : prev.advanceMode,
      };
      saveDictationSpeechSettings(next);
      return next;
    });
  };

  const stopSpeech = () => {
    speechStopRef.current = true;
    speakAbortRef.current?.abort();
    speakAbortRef.current = null;
    if (pauseTimerRef.current != null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setSpeaking(false);
    setSpeechMode("idle");
    setSentenceIndex(0);
    setSentenceTotal(0);
    setRepeatIndex(0);
  };

  const prepareSpeechEngine = () => {
    const plain = expectedPlain.trim();
    if (!plain) return null;

    speechStopRef.current = true;
    speakAbortRef.current?.abort();
    if (pauseTimerRef.current != null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    speechStopRef.current = false;
    const abort = new AbortController();
    speakAbortRef.current = abort;
    const voiceId = resolveEdgeDictationVoiceId(speechSettings.voiceName);
    return {
      plain,
      voiceId,
      rate: clampRate(speechSettings.rate),
      signal: abort.signal,
    };
  };

  const playEdgeUtterance = async (
    text: string,
    voiceId: string,
    rate: number,
    signal: AbortSignal,
  ) => {
    const blob = await fetchDictationEdgeTtsMp3({
      text: applySpeechPronunciations(text),
      voice: voiceId,
      rate,
      signal,
    });
    if (speechStopRef.current || signal.aborted) return;
    await playDictationMp3Blob(blob, {
      signal,
      onAudio: (audio) => {
        audioRef.current = audio;
      },
    });
  };

  const isAbortError = (err: unknown) =>
    err instanceof DOMException
      ? err.name === "AbortError"
      : err instanceof Error && err.name === "AbortError";

  /** Étape 1 — tout le texte d’une traite (sans pause ni répétitions). */
  const speakContinuous = () => {
    const engine = prepareSpeechEngine();
    if (!engine) return;
    const { plain, voiceId, rate, signal } = engine;

    setListenStep(1);
    setSpeechMode("continuous");
    setSentenceTotal(0);
    setSentenceIndex(0);
    setRepeatIndex(0);
    setSpeaking(true);

    void (async () => {
      try {
        const chunks =
          plain.length <= 2_400
            ? [plain]
            : splitDictationSentences(plain).filter(Boolean);
        for (const chunk of chunks) {
          if (speechStopRef.current || signal.aborted) return;
          await playEdgeUtterance(chunk, voiceId, rate, signal);
        }
      } catch (err) {
        if (!isAbortError(err) && !speechStopRef.current) {
          void message.warning(
            err instanceof Error
              ? err.message
              : "Lecture Microsoft Edge indisponible.",
          );
        }
      } finally {
        if (!speechStopRef.current) {
          setSpeaking(false);
          setSpeechMode("idle");
        }
      }
    })();
  };

  /**
   * Étape 2 — lecture contrôlée.
   * Mode Espace :
   * - R / `replayOnce` : lit 1× la phrase actuelle (hors réglage Répétitions), reste dessus
   * - Espace : avance puis lit la suivante (Répétitions 1×/2×/3×), reste dessus
   */
  const speakControlled = (opts?: {
    replayOnce?: boolean;
    fromIndex?: number;
  }) => {
    const engine = prepareSpeechEngine();
    if (!engine) return;
    const { plain, voiceId, rate, signal } = engine;

    const sentences = splitDictationSentences(plain);
    if (sentences.length === 0) return;

    const startIndex = Math.min(
      Math.max(0, opts?.fromIndex ?? navSentenceIndex),
      sentences.length - 1,
    );
    const pauseMs = clampPause(speechSettings.pauseMs);
    const replayOnce = Boolean(opts?.replayOnce);
    const repeats = replayOnce ? 1 : clampRepeats(speechSettings.repeats);
    const repeatPauseMs = clampRepeatPause(speechSettings.repeatPauseMs);
    const advanceMode = clampAdvanceMode(speechSettings.advanceMode);
    const manualAdvance = advanceMode === "spacebar";

    setListenStep(2);
    setSpeechMode("controlled");
    setSentenceTotal(sentences.length);
    setSentenceIndex(startIndex + 1);
    setNavSentenceIndex(startIndex);
    setRepeatIndex(1);
    setSpeaking(true);

    const finishSpeech = (lastIndex: number) => {
      setSpeaking(false);
      setSpeechMode("idle");
      setSentenceIndex(0);
      setSentenceTotal(sentences.length);
      setRepeatIndex(0);
      setNavSentenceIndex(Math.min(lastIndex, sentences.length - 1));
    };

    /** Mode Espace : après lecture, rester sur la phrase (Espace gère l’avance). */
    const finishManualSentence = (index: number) => {
      setSpeaking(false);
      setSpeechMode("idle");
      setSentenceIndex(0);
      setRepeatIndex(0);
      setSentenceTotal(sentences.length);
      setNavSentenceIndex(index);
    };

    const speakAt = (index: number, pass: number) => {
      if (speechStopRef.current || signal.aborted) return;
      if (index >= sentences.length) {
        finishSpeech(sentences.length - 1);
        return;
      }
      setSentenceIndex(index + 1);
      setNavSentenceIndex(index);
      setRepeatIndex(pass + 1);
      const spoken = expandPunctuationForSpeech(sentences[index]!);

      void (async () => {
        try {
          await playEdgeUtterance(spoken, voiceId, rate, signal);
        } catch (err) {
          if (isAbortError(err) || speechStopRef.current) return;
          void message.warning(
            err instanceof Error
              ? err.message
              : "Lecture Microsoft Edge indisponible.",
          );
          finishSpeech(index);
          return;
        }
        if (speechStopRef.current || signal.aborted) return;
        const nextPass = pass + 1;
        if (nextPass < repeats) {
          pauseTimerRef.current = window.setTimeout(() => {
            pauseTimerRef.current = null;
            speakAt(index, nextPass);
          }, repeatPauseMs);
          return;
        }
        if (manualAdvance || replayOnce) {
          finishManualSentence(index);
          return;
        }
        if (index + 1 >= sentences.length) {
          finishSpeech(index);
          return;
        }
        pauseTimerRef.current = window.setTimeout(() => {
          pauseTimerRef.current = null;
          speakAt(index + 1, 0);
        }, pauseMs);
      })();
    };

    speakAt(startIndex, 0);
  };

  speakControlledRef.current = speakControlled;

  const goToSentence = (index: number) => {
    if (speaking || playSentences.length === 0) return;
    setNavSentenceIndex(Math.min(Math.max(0, index), playSentences.length - 1));
  };
  goToSentenceRef.current = goToSentence;
  navSentenceIndexRef.current = navSentenceIndex;
  playSentencesLenRef.current = playSentences.length;

  /** Mode Espace / mobile Play : phrase suivante + lecture. */
  const playNextSentence = () => {
    if (revealed || speaking || playSentences.length === 0) return;
    const current = navSentenceIndex;
    const last = playSentences.length - 1;
    if (current >= last) return;
    const next = current + 1;
    goToSentence(next);
    speakControlled({ fromIndex: next });
  };

  /** Mode Espace / bouton R : lire la phrase actuelle (1×). */
  const replayCurrentSentence = () => {
    if (revealed || speaking || playSentences.length === 0) return;
    speakControlled({
      replayOnce: true,
      fromIndex: navSentenceIndex,
    });
  };

  useEffect(() => {
    if (phase !== "play" || listenStep !== 2) return;

    const isTypingTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target.isContentEditable
      );
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      if (revealed) return;

      if (event.key === "ArrowLeft") {
        if (speaking) return;
        event.preventDefault();
        goToSentenceRef.current(navSentenceIndexRef.current - 1);
        return;
      }
      if (event.key === "ArrowRight") {
        if (speaking) return;
        event.preventDefault();
        goToSentenceRef.current(navSentenceIndexRef.current + 1);
        return;
      }

      if (speechSettings.advanceMode !== "spacebar") return;

      if (event.code === "Space" || event.key === " ") {
        if (speaking) return;
        event.preventDefault();
        const current = navSentenceIndexRef.current;
        const last = Math.max(0, playSentencesLenRef.current - 1);
        if (current >= last) return;
        const next = current + 1;
        goToSentenceRef.current(next);
        speakControlledRef.current({ fromIndex: next });
        return;
      }

      if (event.key === "r" || event.key === "R" || event.code === "KeyR") {
        if (speaking) return;
        event.preventDefault();
        speakControlledRef.current({
          replayOnce: true,
          fromIndex: navSentenceIndexRef.current,
        });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, listenStep, speechSettings.advanceMode, revealed, speaking]);

  const onStart = (chosenTextId?: string | null) => {
    const id = chosenTextId ?? textId;
    if (!id) {
      void message.warning("Choisis un texte.");
      return;
    }
    const full = getClassicDictationText(id);
    if (!full) {
      void message.error("Texte introuvable.");
      return;
    }
    setTextId(id);
    stopSpeech();
    setListenStep(1);
    setActiveText(full);
    setParagraphs(
      sliceDictationForClasse(full.paragraphs, selection?.classe.key),
    );
    setAnswer("");
    setRevealed(false);
    setCorrectWords(0);
    setTotalWords(0);
    setAnswerDiffs([]);
    setCorrectionTokens([]);
    setPhase("play");
    window.setTimeout(() => answerRef.current?.focus(), 0);
  };

  const applyGradeResult = (
    result: ReturnType<typeof gradeDictation>,
    rawAnswer: string,
  ) => {
    setAnswer(rawAnswer);
    setCorrectWords(result.correctWords);
    setTotalWords(result.totalWords);
    setAnswerDiffs(result.diffs);
    setCorrectionTokens(result.diffs.map((d) => d.student ?? ""));
  };

  const onValidate = () => {
    if (revealed) return;
    if (!answer.trim()) {
      void message.warning("Écris la dictée avant de valider.");
      return;
    }
    stopSpeech();
    const result = gradeDictation(answer, expectedPlain, correctionRules);
    applyGradeResult(result, answer);
    setRevealed(true);
    if (result.diffs.some((d) => !d.ok)) {
      void message.info(
        "Corrige les mots en rouge, puis valide la correction.",
      );
    }
  };

  const onValidateCorrection = () => {
    if (!revealed) return;
    const nextAnswer = correctionTokens
      .map((t) => t.trim())
      .filter(Boolean)
      .join(" ");
    if (!nextAnswer) {
      void message.warning("Écris ta correction avant de valider.");
      return;
    }
    const result = gradeDictation(nextAnswer, expectedPlain, correctionRules);
    applyGradeResult(result, nextAnswer);
    if (result.diffs.some((d) => !d.ok)) {
      void message.warning(
        "Il reste des fautes — les mots encore faux restent en rouge.",
      );
    } else {
      void message.success("Correction validée — bravo !");
    }
  };

  const onPrepDone = () => {
    setPhase("score");
  };

  const onRestart = () => {
    stopSpeech();
    setPhase("setup");
    setSetupStep(0);
    setActiveText(null);
    setParagraphs([]);
    setAnswer("");
    setRevealed(false);
    setCorrectWords(0);
    setTotalWords(0);
    setAnswerDiffs([]);
    setCorrectionTokens([]);
  };

  const errorDiffs = useMemo(
    () => answerDiffs.filter((d) => !d.ok),
    [answerDiffs],
  );
  const needsCorrection = revealed && errorDiffs.length > 0;

  const isCorrectionTokenOk = (expected: string | null, value: string) => {
    const v = value.trim();
    if (expected == null) return v.length === 0;
    if (!v) return false;
    return gradeAnswer(v, expected, [], correctionRules).ok;
  };

  if (!selection) return null;

  return (
    <div className="lexigo-conjugation-ref lexigo-dictation">
      <Breadcrumb
        className="lexigo-math-catalog-breadcrumb lexigo-conjugation-breadcrumb"
        items={[
          { title: <HomeOutlined /> },
          { title: selection.classe.label },
          { title: groupeLabel },
          { title: selection.matiere.label },
          {
            title: (
              <Link
                to={{
                  pathname: "/",
                  search: `?${orthographeHubSearchParams(selection).toString()}`,
                }}
              >
                {ORTHOGRAPHE_TOPIC.label}
              </Link>
            ),
          },
          { title: DICTATION_MODULE.label },
        ]}
      />

      <div className="lexigo-conjugation-hero">
        {modality === "dictee" || phase === "setup" ? (
          <Button
            type="text"
            size="small"
            className="lexigo-conjugation-settings-btn"
            icon={<SettingOutlined />}
            aria-label="Réglages de la dictée"
            onClick={() => setSettingsOpen(true)}
          />
        ) : null}
        <Modal
          title="Réglages de la dictée"
          open={settingsOpen}
          onCancel={() => setSettingsOpen(false)}
          footer={
            <Button type="primary" onClick={() => setSettingsOpen(false)}>
              Fermer
            </Button>
          }
          width={520}
          destroyOnClose
          className="lexigo-dictation-settings-modal"
          centered
        >
          <div className="lexigo-dictation-settings-modal-body">
            <section className="lexigo-dictation-settings-section">
              <Typography.Title
                level={5}
                className="lexigo-dictation-settings-section-title"
              >
                <CustomerServiceOutlined /> Écoute
              </Typography.Title>
              <p className="lexigo-dictation-settings-section-lead">
                Voix Microsoft Edge (neurales), débit et rythme pour la modalité
                Dictée (étape 2 phrase par phrase).
              </p>
              <div className="lexigo-dictation-speech-settings lexigo-dictation-speech-settings--modal">
                <label className="lexigo-dictation-option-tile">
                  <span className="lexigo-dictation-option-tile-label">
                    <CustomerServiceOutlined /> Voix
                  </span>
                  <Select
                    size="middle"
                    className="lexigo-dictation-voice-select"
                    value={speechSettings.voiceName || "__auto__"}
                    onChange={(value) =>
                      updateSpeechSettings({
                        voiceName: value === "__auto__" ? "" : String(value),
                      })
                    }
                    options={[
                      {
                        value: "__auto__",
                        label: "Auto (Denise · France)",
                      },
                      ...EDGE_DICTATION_VOICES.map((v) => ({
                        value: v.id,
                        label: `${v.label} · Microsoft Edge`,
                      })),
                    ]}
                    disabled={speaking || revealed}
                    aria-label="Voix Microsoft Edge"
                    getPopupContainer={(node) =>
                      node.parentElement ?? document.body
                    }
                  />
                </label>
                <label className="lexigo-dictation-option-tile">
                  <span className="lexigo-dictation-option-tile-label">
                    <SoundOutlined /> Débit
                  </span>
                  <span className="lexigo-dictation-option-tile-value">
                    {speechRateLabel(speechSettings.rate)}
                  </span>
                  <Slider
                    min={0.6}
                    max={1.1}
                    step={0.05}
                    value={speechSettings.rate}
                    onChange={(v) => updateSpeechSettings({ rate: Number(v) })}
                    disabled={speaking || revealed}
                    tooltip={{ formatter: (v) => Number(v).toFixed(2) }}
                    aria-label="Débit de lecture"
                  />
                </label>
                <div className="lexigo-dictation-option-pair">
                  <label className="lexigo-dictation-option-tile">
                    <span className="lexigo-dictation-option-tile-label">
                      <RedoOutlined /> Répétitions
                    </span>
                    <Segmented
                      size="middle"
                      value={speechSettings.repeats}
                      onChange={(v) =>
                        updateSpeechSettings({
                          repeats: clampRepeats(Number(v)),
                        })
                      }
                      options={[
                        { value: 1, label: "1×" },
                        { value: 2, label: "2×" },
                        { value: 3, label: "3×" },
                      ]}
                      disabled={speaking || revealed}
                      aria-label="Nombre de répétitions par phrase"
                    />
                  </label>
                  <label className="lexigo-dictation-option-tile">
                    <span className="lexigo-dictation-option-tile-label">
                      <PlayCircleOutlined /> Avance
                    </span>
                    <Segmented
                      size="middle"
                      value={speechSettings.advanceMode}
                      onChange={(v) =>
                        updateSpeechSettings({
                          advanceMode: clampAdvanceMode(
                            v as DictationAdvanceMode,
                          ),
                        })
                      }
                      options={[
                        { value: "auto", label: "Auto" },
                        { value: "spacebar", label: "Espace" },
                      ]}
                      disabled={speaking || revealed}
                      aria-label="Mode d’avance entre phrases"
                    />
                    <span className="lexigo-dictation-option-tile-hint">
                      {speechSettings.advanceMode === "spacebar"
                        ? "Espace / Phrase suivante = suivante · R / Relire = phrase actuelle."
                        : "Enchaîne automatiquement après la pause."}
                    </span>
                  </label>
                </div>
                {speechSettings.advanceMode === "auto" ? (
                  <label className="lexigo-dictation-option-tile">
                    <span className="lexigo-dictation-option-tile-label">
                      <FieldTimeOutlined /> Entre phrases
                    </span>
                    <span className="lexigo-dictation-option-tile-value">
                      {formatPauseDuration(speechSettings.pauseMs)}
                    </span>
                    <Slider
                      min={SENTENCE_PAUSE_MIN_MS}
                      max={SENTENCE_PAUSE_MAX_MS}
                      step={SENTENCE_PAUSE_STEP_MS}
                      value={speechSettings.pauseMs}
                      onChange={(v) =>
                        updateSpeechSettings({ pauseMs: Number(v) })
                      }
                      disabled={speaking || revealed}
                      tooltip={{
                        formatter: (v) => formatPauseDuration(Number(v)),
                      }}
                      aria-label="Pause entre phrases (écriture manuscrite)"
                    />
                    <span className="lexigo-dictation-option-tile-hint">
                      {handwritingPauseHint(selection?.classe.key)}{" "}
                      <button
                        type="button"
                        className="lexigo-dictation-option-tile-hint-btn"
                        disabled={speaking || revealed}
                        onClick={() =>
                          updateSpeechSettings({
                            pauseMs: defaultSentencePauseMs(
                              selection?.classe.key,
                            ),
                            repeatPauseMs: defaultRepeatPauseMs(
                              selection?.classe.key,
                            ),
                          })
                        }
                      >
                        Appliquer le conseil
                      </button>
                    </span>
                  </label>
                ) : null}
                <label
                  className={[
                    "lexigo-dictation-option-tile",
                    speechSettings.repeats <= 1
                      ? "lexigo-dictation-option-tile--disabled"
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <span className="lexigo-dictation-option-tile-label">
                    <FieldTimeOutlined /> Entre répétitions
                  </span>
                  <span className="lexigo-dictation-option-tile-value">
                    {formatPauseDuration(speechSettings.repeatPauseMs)}
                  </span>
                  <Slider
                    min={REPEAT_PAUSE_MIN_MS}
                    max={REPEAT_PAUSE_MAX_MS}
                    step={REPEAT_PAUSE_STEP_MS}
                    value={speechSettings.repeatPauseMs}
                    onChange={(v) =>
                      updateSpeechSettings({ repeatPauseMs: Number(v) })
                    }
                    disabled={
                      speaking || revealed || speechSettings.repeats <= 1
                    }
                    tooltip={{
                      formatter: (v) => formatPauseDuration(Number(v)),
                    }}
                    aria-label="Pause entre répétitions de la même phrase"
                  />
                </label>
              </div>
            </section>

            <Divider style={{ margin: "8px 0 16px" }} />

            <section className="lexigo-dictation-settings-section">
              <Flex justify="space-between" align="center" gap={8} wrap="wrap">
                <Typography.Title
                  level={5}
                  className="lexigo-dictation-settings-section-title"
                >
                  <EditOutlined /> Correction
                </Typography.Title>
                <Button type="text" size="small" onClick={resetCorrectionRules}>
                  Réinitialiser
                </Button>
              </Flex>
              <p className="lexigo-dictation-settings-section-lead">
                Mêmes options que pour les listes Lexigo. Pour les dictées, tout
                est désactivé par défaut (correction stricte).
              </p>
              <Space
                direction="vertical"
                size={12}
                className="lexigo-dictation-correction-rules"
                style={{ display: "flex" }}
              >
                <Flex justify="space-between" align="center" gap={12}>
                  <div>
                    <Typography.Text strong>
                      Ignorer les espaces
                    </Typography.Text>
                    <div>
                      <Typography.Text type="secondary">
                        Trim début/fin avant comparaison
                      </Typography.Text>
                    </div>
                  </div>
                  <Switch
                    checked={Boolean(correctionRules.trim)}
                    onChange={(checked) =>
                      patchCorrectionRules({ trim: checked })
                    }
                  />
                </Flex>

                <Flex justify="space-between" align="center" gap={12}>
                  <div>
                    <Typography.Text strong>
                      Ignorer la ponctuation
                    </Typography.Text>
                    <div>
                      <Typography.Text type="secondary">
                        Points, virgules, guillemets… ignorés pour la
                        comparaison
                      </Typography.Text>
                    </div>
                  </div>
                  <Switch
                    checked={Boolean(correctionRules.ignorePunctuation)}
                    onChange={(checked) =>
                      patchCorrectionRules({ ignorePunctuation: checked })
                    }
                  />
                </Flex>

                <Flex justify="space-between" align="center" gap={12}>
                  <div>
                    <Typography.Text strong>
                      Ignorer majuscules / minuscules
                    </Typography.Text>
                    <div>
                      <Typography.Text type="secondary">
                        Activé : « Maison » et « maison » comptent pareil.
                        Désactivé : majuscules/minuscules comptent.
                      </Typography.Text>
                    </div>
                  </div>
                  <Switch
                    checked={!Boolean(correctionRules.caseSensitive)}
                    onChange={(checked) =>
                      patchCorrectionRules({ caseSensitive: !checked })
                    }
                  />
                </Flex>

                <Flex justify="space-between" align="center" gap={12}>
                  <div>
                    <Typography.Text strong>
                      Ignorer les accents
                    </Typography.Text>
                    <div>
                      <Typography.Text type="secondary">
                        Diacritiques (FR / IT / DE / EN / latin) ; ligatures œ,
                        æ ; allemand ß = ss
                      </Typography.Text>
                    </div>
                  </div>
                  <Switch
                    checked={Boolean(correctionRules.ignoreAccents)}
                    onChange={(checked) =>
                      patchCorrectionRules({ ignoreAccents: checked })
                    }
                  />
                </Flex>

                <Flex justify="space-between" align="center" gap={12}>
                  <div>
                    <Typography.Text strong>Tolérance 10%</Typography.Text>
                    <div>
                      <Typography.Text type="secondary">
                        Accepte jusqu’à ~10% de fautes (mots courts)
                      </Typography.Text>
                    </div>
                  </div>
                  <Switch
                    checked={(correctionRules.fuzzyMode ?? "exact") === "lev10"}
                    onChange={(checked) =>
                      patchCorrectionRules({
                        fuzzyMode: checked ? "lev10" : "exact",
                      })
                    }
                  />
                </Flex>

                <Flex justify="space-between" align="center" gap={12}>
                  <div>
                    <Typography.Text strong>Tolérance 40%</Typography.Text>
                    <div>
                      <Typography.Text type="secondary">
                        Plus permissif. (Grosses fautes d’orthographe)
                      </Typography.Text>
                    </div>
                  </div>
                  <Switch
                    checked={(correctionRules.fuzzyMode ?? "exact") === "lev40"}
                    onChange={(checked) =>
                      patchCorrectionRules({
                        fuzzyMode: checked ? "lev40" : "exact",
                      })
                    }
                  />
                </Flex>

                <Flex justify="space-between" align="center" gap={12}>
                  <div>
                    <Typography.Text strong>Mode dyslexie</Typography.Text>
                    <div>
                      <Typography.Text type="secondary">
                        Tolérance basée sur similarité (mots proches)
                      </Typography.Text>
                    </div>
                  </div>
                  <Switch
                    checked={
                      (correctionRules.fuzzyMode ?? "exact") === "jaroWinkler"
                    }
                    onChange={(checked) =>
                      patchCorrectionRules({
                        fuzzyMode: checked ? "jaroWinkler" : "exact",
                      })
                    }
                  />
                </Flex>
              </Space>
            </section>
          </div>
        </Modal>
        <div className="lexigo-conjugation-hero-inner">
          <div className="lexigo-conjugation-hero-copy">
            <span className="lexigo-conjugation-hero-kicker">
              <EditOutlined />
              Français · orthographe
            </span>
            <div className="lexigo-math-catalog-header-title-row">
              <Typography.Title
                level={2}
                className="lexigo-conjugation-hero-title"
                style={{ margin: 0 }}
              >
                {DICTATION_MODULE.label}
                <span className="lexigo-title-help-slot">
                  <Popover
                    trigger="click"
                    placement="bottomLeft"
                    title={`Comment utiliser ${DICTATION_MODULE.label}`}
                    content={
                      <div className="lexigo-conjugation-help lexigo-help">
                        <p>
                          1. Clique une modalité (<em>Préparation</em> ou{" "}
                          <em>Dictée</em>), puis un texte (
                          {wordsInRangeLabel(
                            classeProfile.minWords,
                            classeProfile.maxWords,
                          )}{" "}
                          pour la {selection?.classe.label}) : un clic sur le
                          texte démarre.
                        </p>
                        <p>
                          2. En Dictée : étape 1 lecture en continu, puis étape
                          2 phrase par phrase.
                        </p>
                        <ul
                          className="lexigo-help-controls"
                          aria-label="Contrôles"
                        >
                          <li>
                            <span className="lexigo-help-chip" aria-hidden>
                              <SettingOutlined />
                            </span>
                            <span className="lexigo-help-control-text">
                              <strong>Réglages</strong>
                              <span>Écoute et correction</span>
                            </span>
                          </li>
                          <li>
                            <span className="lexigo-help-chip" aria-hidden>
                              <PlayCircleOutlined />
                            </span>
                            <span className="lexigo-help-control-text">
                              <strong>Phrase suivante</strong>
                            </span>
                            <kbd>Espace</kbd>
                          </li>
                          <li>
                            <span className="lexigo-help-chip" aria-hidden>
                              <SoundOutlined />
                            </span>
                            <span className="lexigo-help-control-text">
                              <strong>Relire</strong>
                            </span>
                            <kbd>R</kbd>
                          </li>
                          <li>
                            <span
                              className="lexigo-help-chip lexigo-help-chip--pair"
                              aria-hidden
                            >
                              <LeftOutlined />
                              <RightOutlined />
                            </span>
                            <span className="lexigo-help-control-text">
                              <strong>Changer de phrase</strong>
                            </span>
                            <span className="lexigo-help-keys">
                              <kbd>←</kbd>
                              <kbd>→</kbd>
                            </span>
                          </li>
                        </ul>
                        <p>
                          3. Après validation, corrige les mots en rouge dans le
                          texte, puis <em>Valider la correction</em>. Les fautes
                          restent rouges si elles sont encore fausses. Types :
                          orthographe, grammaire, ponctuation, conjugaison.
                        </p>
                      </div>
                    }
                  >
                    <Button
                      type="text"
                      size="small"
                      className="lexigo-conjugation-help-btn"
                      icon={<QuestionCircleOutlined />}
                      aria-label={`Comment utiliser ${DICTATION_MODULE.label}`}
                    />
                  </Popover>
                </span>
              </Typography.Title>
            </div>
          </div>
        </div>
      </div>

      {phase === "setup" ? (
        <div className="lexigo-conjugation-practice-setup">
          <div className="lexigo-conjugation-cloze-steps">
            <Button
              type={setupStep === 0 ? "primary" : "default"}
              onClick={() => setSetupStep(0)}
            >
              1. Modalité
            </Button>
            <Button
              type={setupStep === 1 ? "primary" : "default"}
              onClick={() => setSetupStep(1)}
            >
              2. Texte
            </Button>
          </div>

          {setupStep === 0 ? (
            <section className="lexigo-conjugation-practice-panel">
              <Typography.Paragraph type="secondary" style={{ marginTop: 0 }}>
                Deux façons de travailler — choisis une modalité.
              </Typography.Paragraph>
              <div className="lexigo-dictation-modality-grid">
                <Card
                  size="small"
                  hoverable
                  className={[
                    "lexigo-conjugation-cloze-text-card",
                    modality === "preparation"
                      ? "lexigo-conjugation-cloze-text-card--selected"
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => {
                    setModality("preparation");
                    setSetupStep(1);
                  }}
                >
                  {modality === "preparation" ? (
                    <CheckCircleFilled
                      className="lexigo-conjugation-cloze-text-card-check"
                      aria-label="Modalité sélectionnée"
                    />
                  ) : null}
                  <Typography.Text strong>
                    <BookOutlined /> Préparation
                  </Typography.Text>
                  <div className="lexigo-conjugation-cloze-text-meta">
                    Le texte s’affiche : tu le recopies soigneusement sur ton
                    cahier.
                  </div>
                </Card>
                <Card
                  size="small"
                  hoverable
                  className={[
                    "lexigo-conjugation-cloze-text-card",
                    modality === "dictee"
                      ? "lexigo-conjugation-cloze-text-card--selected"
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => {
                    setModality("dictee");
                    setSetupStep(1);
                  }}
                >
                  {modality === "dictee" ? (
                    <CheckCircleFilled
                      className="lexigo-conjugation-cloze-text-card-check"
                      aria-label="Modalité sélectionnée"
                    />
                  ) : null}
                  <Typography.Text strong>
                    <FormOutlined /> Dictée
                  </Typography.Text>
                  <div className="lexigo-conjugation-cloze-text-meta">
                    Tu écoutes le texte, puis tu l’écris ici sans le voir.
                  </div>
                </Card>
              </div>
            </section>
          ) : null}

          {setupStep === 1 ? (
            <section className="lexigo-conjugation-practice-panel">
              <Typography.Paragraph type="secondary" style={{ marginTop: 0 }}>
                {catalog.length} textes pour la {selection.classe.label} —{" "}
                {wordsInRangeLabel(
                  classeProfile.minWords,
                  classeProfile.maxWords,
                )}
                . {classeProfile.focus} Un clic démarre.
              </Typography.Paragraph>
              {CLASSIC_DIFFICULTY_ORDER.map((level) => {
                const items = catalogByDifficulty[level];
                if (items.length === 0) return null;
                return (
                  <div
                    key={level}
                    className="lexigo-conjugation-cloze-difficulty-block"
                  >
                    <div className="lexigo-conjugation-cloze-difficulty-heading">
                      <Tag color={difficultyTagColor(level)}>
                        {CLASSIC_DIFFICULTY_LABELS[level]}
                      </Tag>
                      <Typography.Text type="secondary">
                        {items.length} texte{items.length > 1 ? "s" : ""}
                      </Typography.Text>
                    </div>
                    <div className="lexigo-conjugation-cloze-text-grid">
                      {items.map((item) => {
                        const full = getClassicDictationText(item.id);
                        const words = full
                          ? dictationTextWordCountForClasse(
                              full,
                              selection.classe.key,
                            )
                          : item.wordCount;
                        return (
                          <Card
                            key={item.id}
                            size="small"
                            hoverable
                            className={[
                              "lexigo-conjugation-cloze-text-card",
                              textId === item.id
                                ? "lexigo-conjugation-cloze-text-card--selected"
                                : "",
                            ]
                              .filter(Boolean)
                              .join(" ")}
                            onClick={() => onStart(item.id)}
                          >
                            {textId === item.id ? (
                              <CheckCircleFilled
                                className="lexigo-conjugation-cloze-text-card-check"
                                aria-label="Texte sélectionné"
                              />
                            ) : null}
                            <Typography.Text strong>
                              {item.title}
                            </Typography.Text>
                            <div className="lexigo-conjugation-cloze-text-meta">
                              {item.author}
                              <span aria-hidden> · </span>
                              {item.work}
                              <span aria-hidden> · </span>
                              {words} mots
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              <div className="lexigo-conjugation-practice-actions">
                <Button onClick={() => setSetupStep(0)}>Retour</Button>
              </div>
            </section>
          ) : null}
        </div>
      ) : null}

      {phase === "play" && activeText && modality === "preparation" ? (
        <div className="lexigo-conjugation-practice-play">
          <div className="lexigo-conjugation-verb lexigo-conjugation-practice-card">
            <Typography.Title level={4} style={{ margin: "0 0 4px" }}>
              {activeText.title}{" "}
              <Tag color={difficultyTagColor(activeText.difficulty)}>
                {CLASSIC_DIFFICULTY_LABELS[activeText.difficulty]}
              </Tag>
              <Tag>{selection.classe.label}</Tag>
              <Tag>Préparation</Tag>
              <Tag>{countDictationWords(expectedPlain)} mots</Tag>
            </Typography.Title>
            <Typography.Paragraph
              type="secondary"
              style={{ margin: "0 0 12px" }}
            >
              {activeText.author} — {activeText.work}
            </Typography.Paragraph>
            <Typography.Paragraph className="lexigo-dictation-prep-instruction">
              Recopie soigneusement ce texte sur ton cahier. Prends ton temps,
              soigne l’orthographe et la ponctuation.
            </Typography.Paragraph>

            <div className="lexigo-dictation-reference lexigo-dictation-prep-text">
              {paragraphs.map((p) => (
                <p key={p.id} className="lexigo-dictation-reference-p">
                  {p.text}
                </p>
              ))}
            </div>

            {activeGlossary.length > 0 ? (
              <div className="lexigo-conjugation-cloze-glossary">
                <Typography.Title
                  level={5}
                  className="lexigo-conjugation-cloze-glossary-title"
                >
                  Mots rares (*)
                </Typography.Title>
                <dl className="lexigo-conjugation-cloze-glossary-list">
                  {activeGlossary.map((g) => (
                    <div
                      key={g.term}
                      className="lexigo-conjugation-cloze-glossary-item"
                    >
                      <dt>
                        {g.term}
                        <span aria-hidden>*</span>
                      </dt>
                      <dd>{g.definition}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}

            <div className="lexigo-conjugation-practice-actions">
              <Button type="primary" size="large" onClick={onPrepDone}>
                J’ai recopié
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {phase === "play" && activeText && modality === "dictee" ? (
        <div className="lexigo-conjugation-practice-play">
          <div className="lexigo-conjugation-verb lexigo-conjugation-practice-card lexigo-dictation-play-card">
            <Typography.Title level={4} style={{ margin: "0 0 4px" }}>
              {activeText.title}{" "}
              <Tag color={difficultyTagColor(activeText.difficulty)}>
                {CLASSIC_DIFFICULTY_LABELS[activeText.difficulty]}
              </Tag>
              <Tag>{selection.classe.label}</Tag>
              <Tag>Dictée</Tag>
              <Tag>{countDictationWords(expectedPlain)} mots</Tag>
            </Typography.Title>
            <Typography.Paragraph
              type="secondary"
              style={{ margin: "0 0 16px" }}
            >
              {activeText.author} — {activeText.work}
            </Typography.Paragraph>

            <div className="lexigo-dictation-listen">
              {listenStep === 1 ? (
                <section
                  className={[
                    "lexigo-dictation-player",
                    speaking && speechMode === "continuous"
                      ? "lexigo-dictation-player--live"
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <header className="lexigo-dictation-player-head">
                    <div className="lexigo-dictation-player-badge">
                      Étape 1 / 2
                    </div>
                    <div className="lexigo-dictation-player-head-copy">
                      <Typography.Title
                        level={5}
                        className="lexigo-dictation-player-title"
                      >
                        Lecture en continu
                      </Typography.Title>
                      <Typography.Paragraph className="lexigo-dictation-player-lead">
                        Tout le texte d’une traite — pour te faire une idée. Tu
                        écriras ensuite.
                      </Typography.Paragraph>
                    </div>
                    <div
                      className={[
                        "lexigo-dictation-player-wave",
                        speaking && speechMode === "continuous"
                          ? "lexigo-dictation-player-wave--on"
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      aria-hidden
                    >
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>
                  </header>

                  <div className="lexigo-dictation-player-deck">
                    <Button
                      type="primary"
                      size="large"
                      className="lexigo-dictation-player-play"
                      icon={
                        speaking && speechMode === "continuous" ? (
                          <SoundOutlined />
                        ) : (
                          <PlayCircleOutlined />
                        )
                      }
                      loading={speaking && speechMode === "continuous"}
                      onClick={speakContinuous}
                      disabled={
                        revealed || (speaking && speechMode !== "continuous")
                      }
                    >
                      {speaking && speechMode === "continuous"
                        ? "Lecture en cours…"
                        : "Écouter en continu"}
                    </Button>
                    {speaking && speechMode === "continuous" ? (
                      <Button
                        size="large"
                        icon={<PauseCircleOutlined />}
                        onClick={stopSpeech}
                      >
                        Stop
                      </Button>
                    ) : null}
                    <Button
                      size="large"
                      onClick={() => {
                        stopSpeech();
                        setListenStep(2);
                      }}
                      disabled={revealed || speaking}
                    >
                      Étape 2 — écrire
                    </Button>
                  </div>
                </section>
              ) : null}
            </div>

            {listenStep === 2 ? (
              <div className="lexigo-dictation-write">
                <div className="lexigo-dictation-write-bar">
                  <div className="lexigo-dictation-write-label">
                    <EditOutlined />
                    <span>Ta dictée</span>
                  </div>
                  <div className="lexigo-dictation-write-actions">
                    {speechSettings.advanceMode === "spacebar" &&
                    playSentences.length > 0 ? (
                      <div
                        className="lexigo-dictation-write-phrase-nav"
                        aria-label="Choisir la phrase"
                      >
                        <Button
                          type="default"
                          size="large"
                          icon={<LeftOutlined />}
                          disabled={
                            revealed || speaking || navSentenceIndex <= 0
                          }
                          onClick={() => goToSentence(navSentenceIndex - 1)}
                          aria-label="Phrase précédente"
                        />
                        <span className="lexigo-dictation-write-phrase-count">
                          {navSentenceIndex + 1} / {playSentences.length}
                        </span>
                        <Button
                          type="default"
                          size="large"
                          icon={<RightOutlined />}
                          disabled={
                            revealed ||
                            speaking ||
                            navSentenceIndex >= playSentences.length - 1
                          }
                          onClick={() => goToSentence(navSentenceIndex + 1)}
                          aria-label="Phrase suivante (navigation)"
                        />
                      </div>
                    ) : null}
                    <div className="lexigo-dictation-write-listen-btns">
                      {speechSettings.advanceMode === "auto" ? (
                        <Button
                          type="primary"
                          size="large"
                          className="lexigo-dictation-player-play"
                          icon={
                            speaking && speechMode === "controlled" ? (
                              <SoundOutlined />
                            ) : (
                              <PlayCircleOutlined />
                            )
                          }
                          loading={speaking && speechMode === "controlled"}
                          onClick={() => speakControlled()}
                          disabled={
                            revealed ||
                            playSentences.length === 0 ||
                            (speaking && speechMode !== "controlled")
                          }
                          aria-label="Écouter phrase par phrase"
                        >
                          {speaking && speechMode === "controlled"
                            ? "Lecture…"
                            : navSentenceIndex === 0
                              ? "Écouter phrase par phrase"
                              : `Écouter depuis ${navSentenceIndex + 1}`}
                        </Button>
                      ) : (
                        <>
                          <Button
                            type="primary"
                            size="large"
                            className="lexigo-dictation-player-play"
                            icon={<PlayCircleOutlined />}
                            loading={speaking && speechMode === "controlled"}
                            onClick={playNextSentence}
                            disabled={
                              revealed ||
                              playSentences.length === 0 ||
                              speaking ||
                              navSentenceIndex >= playSentences.length - 1
                            }
                            aria-label="Phrase suivante et lecture"
                          >
                            {speaking && speechMode === "controlled"
                              ? "Lecture…"
                              : "Phrase suivante"}
                          </Button>
                          <Button
                            type="default"
                            size="large"
                            className="lexigo-dictation-write-replay"
                            icon={<SoundOutlined />}
                            loading={speaking && speechMode === "controlled"}
                            onClick={replayCurrentSentence}
                            disabled={
                              revealed || playSentences.length === 0 || speaking
                            }
                            aria-label="Relire la phrase actuelle"
                          >
                            Relire
                            <span
                              className="lexigo-dictation-write-replay-key"
                              aria-hidden
                            >
                              R
                            </span>
                          </Button>
                        </>
                      )}
                      {speaking && speechMode === "controlled" ? (
                        <Button
                          size="large"
                          icon={<PauseCircleOutlined />}
                          onClick={stopSpeech}
                        >
                          Stop
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </div>
                {revealed ? (
                  <div
                    className={
                      needsCorrection
                        ? "lexigo-dictation-answer-review lexigo-dictation-answer-review--correcting"
                        : "lexigo-dictation-answer-review"
                    }
                    aria-label={
                      needsCorrection
                        ? "Corrige les mots en rouge"
                        : "Ta dictée corrigée"
                    }
                  >
                    {needsCorrection
                      ? answerDiffs.map((d) => {
                          const value = correctionTokens[d.index] ?? "";
                          const liveOk = isCorrectionTokenOk(d.expected, value);
                          return (
                            <input
                              key={`ans-${d.index}`}
                              type="text"
                              className={
                                liveOk
                                  ? "lexigo-dictation-answer-word-input"
                                  : "lexigo-dictation-answer-word-input lexigo-dictation-answer-word-input--error"
                              }
                              value={value}
                              size={
                                liveOk
                                  ? Math.max(value.length, 1)
                                  : Math.max(
                                      value.length,
                                      d.expected?.length ?? 1,
                                      1,
                                    )
                              }
                              spellCheck={false}
                              autoComplete="off"
                              aria-invalid={!liveOk}
                              aria-label={
                                liveOk
                                  ? value || `Mot ${d.index + 1}`
                                  : `Corriger le mot ${d.index + 1}${
                                      d.expected
                                        ? ` (attendu : ${d.expected})`
                                        : ""
                                    }`
                              }
                              onChange={(e) => {
                                const next = e.target.value;
                                setCorrectionTokens((prev) => {
                                  const copy = prev.slice();
                                  while (copy.length <= d.index) copy.push("");
                                  copy[d.index] = next;
                                  return copy;
                                });
                              }}
                            />
                          );
                        })
                      : answerDiffs
                          .filter((d) => d.student != null)
                          .map((d) => (
                            <span
                              key={`ans-${d.index}`}
                              className="lexigo-dictation-answer-word"
                            >
                              {d.student}{" "}
                            </span>
                          ))}
                  </div>
                ) : (
                  <Input.TextArea
                    ref={answerRef as never}
                    className="lexigo-dictation-answer"
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    rows={8}
                    placeholder={
                      speechSettings.advanceMode === "spacebar"
                        ? "Écris ici… Relire (R) = phrase actuelle · Play = suivante"
                        : "Écris ici ce que tu entends…"
                    }
                    aria-label="Texte de la dictée"
                  />
                )}
              </div>
            ) : null}

            {revealed ? (
              <>
                {needsCorrection ? (
                  <div className="lexigo-dictation-error-list">
                    <Typography.Paragraph
                      type="secondary"
                      style={{ margin: "0 0 10px" }}
                    >
                      Corrige les mots en rouge dans le texte ci-dessus, puis
                      valide la correction.
                    </Typography.Paragraph>
                    <Typography.Title level={5} style={{ margin: "0 0 10px" }}>
                      Fautes ({errorDiffs.length})
                    </Typography.Title>
                    <ul className="lexigo-dictation-error-rows">
                      {errorDiffs.map((d) => {
                        const kind = (d.kind ??
                          "orthographe") as DictationErrorKind;
                        return (
                          <li
                            key={`err-${d.index}`}
                            className="lexigo-dictation-error-row"
                          >
                            <span className="lexigo-dictation-error-pair">
                              <span className="lexigo-dictation-error-student">
                                {d.student ?? "—"}
                              </span>
                              <span
                                className="lexigo-dictation-error-arrow"
                                aria-hidden
                              >
                                →
                              </span>
                              <span className="lexigo-dictation-error-expected">
                                {d.expected ?? "—"}
                              </span>
                            </span>
                            <span
                              className={`lexigo-dictation-error-kind lexigo-dictation-error-kind--${kind}`}
                            >
                              {DICTATION_ERROR_KIND_LABELS[kind]}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : (
                  <Typography.Paragraph
                    type="secondary"
                    style={{ margin: "0 0 12px" }}
                  >
                    Aucune faute détectée — bravo.
                  </Typography.Paragraph>
                )}
              </>
            ) : null}

            {listenStep === 2 && activeGlossary.length > 0 ? (
              <div className="lexigo-conjugation-cloze-glossary">
                <Typography.Title
                  level={5}
                  className="lexigo-conjugation-cloze-glossary-title"
                >
                  Mots rares (*)
                </Typography.Title>
                <dl className="lexigo-conjugation-cloze-glossary-list">
                  {activeGlossary.map((g) => (
                    <div
                      key={g.term}
                      className="lexigo-conjugation-cloze-glossary-item"
                    >
                      <dt>
                        {g.term}
                        <span aria-hidden>*</span>
                      </dt>
                      <dd>{g.definition}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}

            {listenStep === 2 ? (
              <div className="lexigo-conjugation-practice-actions lexigo-dictation-play-actions">
                <Button
                  type="default"
                  size="large"
                  onClick={() => {
                    stopSpeech();
                    setListenStep(1);
                  }}
                  disabled={revealed || speaking}
                >
                  ← Étape 1
                </Button>
                {!revealed ? (
                  <Button type="primary" size="large" onClick={onValidate}>
                    Valider
                  </Button>
                ) : needsCorrection ? (
                  <Button
                    type="primary"
                    size="large"
                    onClick={onValidateCorrection}
                  >
                    Valider la correction
                  </Button>
                ) : (
                  <Button
                    type="primary"
                    size="large"
                    onClick={() => setPhase("score")}
                  >
                    Voir le score
                  </Button>
                )}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {phase === "score" && modality === "preparation" ? (
        <div className="lexigo-conjugation-practice-score">
          <div className="lexigo-conjugation-verb lexigo-conjugation-practice-score-card lexigo-conjugation-practice-score-card--solid">
            <Typography.Title
              level={3}
              className="lexigo-conjugation-practice-score-heading"
            >
              Préparation terminée
            </Typography.Title>
            <Typography.Title
              level={4}
              className="lexigo-conjugation-practice-score-title"
            >
              Bien joué !
            </Typography.Title>
            <Typography.Paragraph className="lexigo-conjugation-practice-score-body">
              Tu as recopié le texte. Quand tu te sens prêt, refais le même
              extrait en modalité Dictée pour t’entraîner sans le voir.
            </Typography.Paragraph>
            <div className="lexigo-conjugation-practice-actions lexigo-conjugation-practice-score-actions">
              <Button
                type="primary"
                size="large"
                onClick={() => {
                  setModality("dictee");
                  setPhase("setup");
                  setSetupStep(0);
                }}
              >
                Passer à la dictée
              </Button>
              <Button size="large" onClick={onRestart}>
                Autre texte
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {phase === "score" && modality === "dictee" ? (
        <div className="lexigo-conjugation-practice-score">
          <div
            className={[
              "lexigo-conjugation-verb",
              "lexigo-conjugation-practice-score-card",
              `lexigo-conjugation-practice-score-card--${scoreFeedback.tone}`,
            ].join(" ")}
          >
            <Typography.Title
              level={3}
              className="lexigo-conjugation-practice-score-heading"
            >
              Résultat
            </Typography.Title>
            <div className="lexigo-conjugation-practice-score-donut">
              <Progress
                type="circle"
                percent={scorePercent}
                size={148}
                strokeWidth={11}
                strokeColor={practiceScoreRingColor(scorePercent)}
                trailColor="#e6e9ef"
                format={(p) => `${p ?? 0}%`}
                aria-label={`Réussite : ${scorePercent} pour cent`}
              />
            </div>
            <Typography.Paragraph className="lexigo-conjugation-practice-score-fraction">
              <strong>{correctWords}</strong> / {totalWords} mot
              {totalWords > 1 ? "s" : ""} correct
              {totalWords > 1 ? "s" : ""}
            </Typography.Paragraph>
            <Typography.Title
              level={4}
              className="lexigo-conjugation-practice-score-title"
            >
              {scoreFeedback.title}
            </Typography.Title>
            <Typography.Paragraph className="lexigo-conjugation-practice-score-body">
              {scoreFeedback.body}
            </Typography.Paragraph>
            <div className="lexigo-conjugation-practice-actions lexigo-conjugation-practice-score-actions">
              <Button type="primary" size="large" onClick={onRestart}>
                Nouvelle dictée
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
