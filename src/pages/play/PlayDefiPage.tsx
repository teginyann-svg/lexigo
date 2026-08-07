import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { USER_HOME_PATH } from "../../routes/appPaths";
import { Card, Input, Tag, Typography } from "antd";
import type { InputRef } from "antd";
import {
  PLAY_CARD_SUMMARY_SUBTITLE,
  PlayCardHeaderTitle,
  PlayGameSummary,
  PlayGameSummaryActions,
  PlayGameTitleScreen,
  PlayMissingListIdCard,
  PlayPageShell,
  PlayVocabLoadState,
  PlayWordChestIconNav,
  POINTS_PER_CORRECT,
  POINTS_PER_WRONG,
  playCardChromeDefi,
  playCardPhaseClassName,
  playDefiInnerCardBodyTitleScreenClassName,
  playDefiOuterDirectClassName,
  playDefiOuterShellClassName,
  playDeckWrapClassName,
  playDeckWrapStyle,
  playInnerCardClassName,
  playInnerCardCompactClassName,
  playShellControlsClassName,
  playShellStackClassName,
} from "./playShared";
import { PlayStatsProgressRow } from "./PlayStatsProgressRow";
import { usePlayVocabList } from "./usePlayVocabList";
import { resampleRecapBeforeReplay } from "../user/recapTest";
import { usePlayVocabSession } from "./usePlayVocabSession";
import { bundledPublicUrl } from "../../bundledPublicUrl";
import { alternatesFromForms, gradeAnswer, mergePlayCorrectionRules } from "../../play/answerGrading";
import { filterEntriesForPlayTrack } from "../../play/playTrackFilter";
import { usePlayTrack } from "../../hooks/usePlayTrack";

export function PlayDefiPage() {
  const { id } = useParams<{ id: string }>();
  const listId = useMemo(() => id ?? "", [id]);
  const homePath = USER_HOME_PATH;
  const { data, loadError, reload } = usePlayVocabList(listId);
  const [askSide, setAskSide] = useState<"source" | "translation">("source");
  const [answerInput, setAnswerInput] = useState("");
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [lastGradedOk, setLastGradedOk] = useState(false);
  const [lastUserAnswer, setLastUserAnswer] = useState("");

  /** Bonne réponse : points/score/série appliqués à l’ouverture du feedback (comme flashcards au clic « Je savais »). */
  const [correctScoreCommitted, setCorrectScoreCommitted] = useState(false);

  const playHotkeyRootRef = useRef<HTMLDivElement | null>(null);
  const answerInputRef = useRef<InputRef | null>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const ask = p.get("ask");
    if (ask === "translation" || ask === "source") setAskSide(ask);
  }, []);

  const playTrack = usePlayTrack();
  const entries = useMemo(
    () => filterEntriesForPlayTrack(data?.entries ?? [], data?.tracks, playTrack),
    [data?.entries, data?.tracks, playTrack],
  );
  const correctionRules = useMemo(
    () => mergePlayCorrectionRules(data?.correctionRules),
    [data?.correctionRules],
  );

  const resetSessionUi = useCallback(() => {
    setAnswerInput("");
    setFeedbackOpen(false);
    setLastUserAnswer("");
    setLastGradedOk(false);
    setCorrectScoreCommitted(false);
  }, []);

  const {
    order,
    idx,
    setIdx,
    score,
    setScore,
    points,
    setPoints,
    streak,
    setStreak,
    bestStreak,
    setBestStreak,
    mistakes,
    setMistakes,
    phase,
    setPhase,
    titleBootOrder,
    scoreAnimKey,
    setScoreAnimKey,
    streakAnimKey,
    setStreakAnimKey,
    startFromTitle,
    replayAll,
    replayMistakes,
    totalCards,
    registerMasteredEntryId,
    masteredEntryCount,
  } = usePlayVocabSession({
    listDataId: data?.id,
    dataPresent: Boolean(data),
    entries,
    resetSessionUi,
  });

  const handleReplayAll = useCallback(() => {
    resampleRecapBeforeReplay(listId, reload);
    replayAll();
  }, [listId, reload, replayAll]);

  const resetCardInput = useCallback(() => {
    setAnswerInput("");
    setFeedbackOpen(false);
    setLastUserAnswer("");
  }, []);

  const [promptVisible, setPromptVisible] = useState(true);
  const current = useMemo(
    () => (order.length ? entries[order[idx]] : entries[idx]),
    [order, entries, idx],
  );

  useEffect(() => {
    if (phase !== "playing") return;
    resetCardInput();
    setCorrectScoreCommitted(false);
  }, [idx, phase, resetCardInput]);

  // Apparition du décor + ensuite affichage de la question dans la carte.
  useEffect(() => {
    if (phase !== "playing") return;
    if (!current || feedbackOpen) {
      setPromptVisible(true);
      return;
    }
    setPromptVisible(false);
    const t = window.setTimeout(() => setPromptVisible(true), 260);
    return () => window.clearTimeout(t);
  }, [phase, idx, current, feedbackOpen]);

  const goPrevCard = useCallback(() => {
    if (idx <= 0 || feedbackOpen) return;
    setIdx((i) => i - 1);
  }, [idx, feedbackOpen]);

  const validateAnswer = useCallback(() => {
    if (phase !== "playing" || feedbackOpen) return;
    const currentEntry = order.length ? entries[order[idx]] : entries[idx];
    if (!currentEntry || !data) return;
    const expected =
      askSide === "source"
        ? String(currentEntry.translation ?? "")
        : String(currentEntry.source ?? "");
    const alts = alternatesFromForms(currentEntry.forms);
    const { ok } = gradeAnswer(answerInput, expected, alts, correctionRules);
    setLastUserAnswer(answerInput);
    setLastGradedOk(ok);
    if (ok) {
      setScore((s) => s + 1);
      if (current.id) registerMasteredEntryId(current.id);
      setPoints((p) => p + POINTS_PER_CORRECT);
      setScoreAnimKey((k) => k + 1);
      setStreak((prev) => {
        const ns = prev + 1;
        setStreakAnimKey((k) => k + 1);
        setBestStreak((b) => (ns > b ? ns : b));
        return ns;
      });
      setCorrectScoreCommitted(true);
    } else {
      setCorrectScoreCommitted(false);
    }
    setFeedbackOpen(true);
  }, [
    phase,
    feedbackOpen,
    order,
    entries,
    idx,
    data,
    askSide,
    answerInput,
    correctionRules,
    registerMasteredEntryId,
  ]);

  const goNext = useCallback(() => {
    if (phase !== "playing" || !feedbackOpen) return;
    const entry = entries[order[idx]];
    const known = lastGradedOk;
    if (known) {
      if (!correctScoreCommitted) {
        let nextBestStreak = bestStreak;
        setScore((s) => s + 1);
        setPoints((p) => p + POINTS_PER_CORRECT);
        setScoreAnimKey((k) => k + 1);
        const ns = streak + 1;
        setStreak(ns);
        setStreakAnimKey((k) => k + 1);
        if (ns > bestStreak) {
          nextBestStreak = ns;
          setBestStreak(ns);
        }
        void nextBestStreak;
      }
    } else {
      setPoints((p) => p - POINTS_PER_WRONG);
      setStreak(0);
      if (entry?.id) {
        setMistakes((m) => (m.includes(entry.id) ? m : [...m, entry.id]));
      }
    }
    const isLast = idx + 1 >= order.length;
    if (isLast) {
      setPhase("summary");
    } else {
      setIdx((i) => i + 1);
    }
  }, [
    phase,
    feedbackOpen,
    entries,
    order,
    idx,
    lastGradedOk,
    streak,
    bestStreak,
    correctScoreCommitted,
  ]);

  /** Focus sur le champ réponse dès qu’on peut saisir (nouvelle question, retour après feedback). */
  useEffect(() => {
    if (phase !== "playing" || feedbackOpen) return;
    if (entries.length === 0) return;
    const cur = order.length > 0 ? entries[order[idx]] : entries[idx];
    if (!cur) return;

    const id = window.requestAnimationFrame(() => {
      answerInputRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(id);
  }, [phase, idx, feedbackOpen, listId, entries, order]);

  /** Raccourcis clavier (phase jeu uniquement) : ← / → / ↑ / Entrée comme la barre d’icônes (Tab = ordre de tabulation natif). */
  useEffect(() => {
    if (phase !== "playing" || entries.length === 0) return;

    const root = playHotkeyRootRef.current;
    const inputNative = () => answerInputRef.current?.input ?? null;

    const activeInRoot = (): boolean => {
      const ae = document.activeElement;
      return Boolean(root && ae instanceof Node && root.contains(ae));
    };

    const typingInAnswer = (): boolean => {
      const inp = inputNative();
      const ae = document.activeElement;
      return Boolean(inp && ae === inp);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!activeInRoot()) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "Enter") {
        if (feedbackOpen) {
          if (e.repeat) return;
          e.preventDefault();
          goNext();
        }
        return;
      }

      if (e.repeat && (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp")) return;

      if (e.key === "ArrowRight") {
        if (feedbackOpen) {
          e.preventDefault();
          goNext();
          return;
        }
        if (typingInAnswer()) return;
        if (!answerInput.trim()) return;
        e.preventDefault();
        validateAnswer();
        return;
      }

      if (e.key === "ArrowLeft") {
        if (feedbackOpen) return;
        if (typingInAnswer()) return;
        if (idx <= 0) return;
        e.preventDefault();
        goPrevCard();
        return;
      }

      if (e.key === "ArrowUp") {
        if (feedbackOpen && lastGradedOk) return;
        e.preventDefault();
        if (feedbackOpen) setFeedbackOpen(false);
        else resetCardInput();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [
    phase,
    entries.length,
    feedbackOpen,
    lastGradedOk,
    idx,
    answerInput,
    goNext,
    goPrevCard,
    validateAnswer,
    resetCardInput,
  ]);

  if (!listId) {
    return (
      <PlayPageShell>
        <div className={playDeckWrapClassName("load")} style={playDeckWrapStyle()}>
          <div
            className={`${playCardChromeDefi.className} ${playCardPhaseClassName("load")} ${playDefiOuterShellClassName}`}
            style={{ ...playCardChromeDefi.style, padding: 12, boxSizing: "border-box" }}
          >
            <PlayMissingListIdCard />
          </div>
        </div>
      </PlayPageShell>
    );
  }

  if (!data) {
    return (
      <PlayPageShell>
        <div className={playDeckWrapClassName("load")} style={playDeckWrapStyle()}>
          <div
            className={`${playCardChromeDefi.className} ${playCardPhaseClassName("load")} ${playDefiOuterShellClassName}`}
            style={{ ...playCardChromeDefi.style, padding: 12, boxSizing: "border-box" }}
          >
            <PlayVocabLoadState listId={listId} loadError={loadError} onRetry={reload} />
          </div>
        </div>
      </PlayPageShell>
    );
  }

  const deckPhase = phase === "summary" ? "summary" : "playing";

  const question = askSide === "source" ? current?.source : current?.translation;
  const expectedAnswer =
    current == null ? "" : askSide === "source" ? String(current.translation ?? "") : String(current.source ?? "");

  const titleEntryCount =
    titleBootOrder != null && titleBootOrder.length > 0 ? titleBootOrder.length : entries.length;

  const playCardHeaderListTitle =
    phase === "playing" || phase === "title" ? (data.title?.trim() ? data.title : null) : null;
  const playCardHeaderMain =
    phase === "title"
      ? ""
      : entries.length > 0 && phase === "playing" && current
        ? `Question ${idx + 1}/${totalCards}`
        : data.title || "WordChest";
  const playCardHeaderAfter =
    phase === "summary"
      ? PLAY_CARD_SUMMARY_SUBTITLE
      : phase === "title"
        ? `${titleEntryCount} carte${titleEntryCount === 1 ? "" : "s"}`
        : null;

  const defiShellFooter =
    phase === "playing" && current && entries.length > 0 ? (
      <div className={playShellControlsClassName}>
        <div
          className={`lexigo-play-shell-input-wrap${
            feedbackOpen && lastGradedOk
              ? " lexigo-play-shell-input-wrap--correct"
              : feedbackOpen && !lastGradedOk
                ? " lexigo-play-shell-input-wrap--incorrect"
                : ""
          }`}
        >
          <Input
            ref={answerInputRef}
            className="lexigo-play-wc-input"
            size="large"
            value={feedbackOpen ? lastUserAnswer || answerInput : answerInput}
            onChange={(e) => {
              if (!feedbackOpen) setAnswerInput(e.target.value);
            }}
            onPressEnter={() => {
              if (!feedbackOpen && answerInput.trim()) validateAnswer();
            }}
            placeholder="Écris la réponse…"
            readOnly={feedbackOpen}
            aria-label="Ta réponse"
          />
        </div>
        <div className="lexigo-play-shell-controls-nav">
          <PlayWordChestIconNav
            onPrev={goPrevCard}
            prevDisabled={idx <= 0 || feedbackOpen}
            onRedo={() => {
              if (feedbackOpen) setFeedbackOpen(false);
              else resetCardInput();
            }}
            redoDisabled={false}
            showRedo={feedbackOpen && !lastGradedOk}
            onForward={() => {
              if (feedbackOpen) goNext();
              else validateAnswer();
            }}
            forwardDisabled={feedbackOpen ? false : !answerInput.trim()}
            prevAriaLabel="Question précédente"
            redoAriaLabel={feedbackOpen ? "Modifier la réponse" : "Effacer la réponse"}
            forwardAriaLabel={
              feedbackOpen
                ? order.length > 0 && idx + 1 >= order.length
                  ? "Terminer"
                  : "Question suivante"
                : "Valider"
            }
          />
        </div>
      </div>
    ) : phase === "summary" && entries.length > 0 ? (
      <div className={playShellControlsClassName}>
        <div className="lexigo-play-summary-footer-actions">
          <PlayGameSummaryActions onReplayAll={handleReplayAll} homePath={homePath} />
        </div>
      </div>
    ) : null;

  const defiOuterContentClassName =
    defiShellFooter != null ? playShellStackClassName : playDefiOuterDirectClassName;

  return (
    <PlayPageShell>
      <div
        ref={playHotkeyRootRef}
        className={playDeckWrapClassName(deckPhase)}
        style={playDeckWrapStyle()}
      >
        <div className="lexigo-play-defi-deck-row">
          <div
            className={`${playCardChromeDefi.className} ${playCardPhaseClassName(deckPhase)} ${playDefiOuterShellClassName}`}
            style={playCardChromeDefi.style}
          >
          <div className={defiOuterContentClassName}>
          <Card
            className={`${playInnerCardClassName}${
              phase === "playing" ? ` ${playInnerCardCompactClassName}` : ""
            }${
              phase === "playing" && feedbackOpen && lastGradedOk
                ? " lexigo-play-inner-card--answer-correct"
                : phase === "playing" && feedbackOpen && !lastGradedOk
                  ? " lexigo-play-inner-card--answer-incorrect"
                  : ""
            }`}
            bordered={false}
            classNames={
              phase === "title" && entries.length > 0
                ? { body: playDefiInnerCardBodyTitleScreenClassName }
                : undefined
            }
            title={
              <PlayCardHeaderTitle
                points={points}
                showChestBadge={phase === "playing"}
                listTitle={playCardHeaderListTitle}
                afterTitle={playCardHeaderAfter}
              >
                {playCardHeaderMain}
              </PlayCardHeaderTitle>
            }
          >
          {entries.length === 0 ? (
            <div className="lexigo-play-defi-compact-body-fallback">
              <Typography.Text type="secondary">Aucune entrée à jouer.</Typography.Text>
            </div>
          ) : phase === "title" ? (
            <PlayGameTitleScreen
              listTitle={data.title}
              entryCount={titleEntryCount}
              onStart={startFromTitle}
              metaInCardHeader
              sessionHint={
                titleBootOrder != null && titleBootOrder.length > 0
                  ? "Tu vas rejouer uniquement les cartes ratées."
                  : null
              }
            />
          ) : phase === "summary" ? (
            <PlayGameSummary
              score={score}
              totalCards={totalCards}
              listEntryCount={entries.length}
              listMasteredCount={masteredEntryCount}
              points={points}
              bestStreak={bestStreak}
              mistakesCount={mistakes.length}
              onReplayMistakes={replayMistakes}
            />
          ) : !current ? (
            <div className="lexigo-play-defi-compact-body-fallback">
              <Typography.Text type="secondary">Aucune entrée à jouer.</Typography.Text>
            </div>
          ) : (
            <div className="lexigo-play-defi-card-playing-root">
              <section className="lexigo-play-defi-card-section lexigo-play-defi-card-section--chrome" aria-label="Progression">
                <div className="lexigo-play-defi-stats-above-body">
                  <PlayStatsProgressRow
                    score={score}
                    streak={streak}
                    idx={idx}
                    totalCards={totalCards}
                    listEntryCount={entries.length}
                    scoreAnimKey={scoreAnimKey}
                    streakAnimKey={streakAnimKey}
                  />
                </div>
              </section>
              <section className="lexigo-play-defi-card-section lexigo-play-defi-card-section--main" aria-label="Question">
                <div className="lexigo-play-defi-playing-shell">
                  <div className="lexigo-play-defi-playing-outer">
                    <div
                      className="lexigo-play-defi-body-main"
                      data-defi-feedback={feedbackOpen ? "open" : "closed"}
                    >
                      <div className="lexigo-play-wc-panel">
                        <Typography.Title
                          level={3}
                          className={`lexigo-play-wc-prompt${
                            promptVisible ? " lexigo-play-wc-prompt--visible" : " lexigo-play-wc-prompt--hidden"
                          }`}
                        >
                          {promptVisible ? question : ""}
                        </Typography.Title>
                        {feedbackOpen && lastGradedOk && expectedAnswer.trim() ? (
                          <Typography.Text type="secondary" className="lexigo-play-defi-prompt-translation">
                            {expectedAnswer}
                          </Typography.Text>
                        ) : feedbackOpen && !lastGradedOk && expectedAnswer.trim() ? (
                          <Typography.Text className="lexigo-play-defi-prompt-translation lexigo-play-defi-prompt-translation--incorrect">
                            {expectedAnswer}
                          </Typography.Text>
                        ) : null}
                        {feedbackOpen && lastGradedOk ? (
                          <img
                            src={bundledPublicUrl("play/wordchest-correct-coins.png")}
                            alt=""
                            className="lexigo-play-defi-question-coins"
                            decoding="async"
                            aria-hidden
                          />
                        ) : feedbackOpen && !lastGradedOk ? (
                          <img
                            src={bundledPublicUrl("play/wordchest-wrong-skull.png")}
                            alt=""
                            className="lexigo-play-defi-question-wrong"
                            decoding="async"
                            aria-hidden
                          />
                        ) : null}
                        {askSide === "source" && current.forms ? (
                          <Typography.Text type="secondary" className="lexigo-play-wc-forms">
                            {current.forms}
                          </Typography.Text>
                        ) : null}
                      </div>

                      {feedbackOpen && lastGradedOk ? (
                        <div className="lexigo-play-defi-correct-tag-footer">
                          <Tag color="#7ba800" className="lexigo-play-defi-answer-tag">
                            Correct !
                          </Tag>
                        </div>
                      ) : feedbackOpen ? (
                        <div className="lexigo-play-defi-incorrect-tag-footer">
                          <Tag color="#c71438" className="lexigo-play-defi-answer-tag">
                            Faux
                          </Tag>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}
          </Card>
          {defiShellFooter}
          </div>
          </div>
        </div>
      </div>
    </PlayPageShell>
  );
}
