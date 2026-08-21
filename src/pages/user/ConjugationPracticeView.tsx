import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AutoComplete,
  Breadcrumb,
  Button,
  Checkbox,
  Empty,
  Input,
  Popover,
  Radio,
  Space,
  Spin,
  Progress,
  Steps,
  Switch,
  Typography,
  message,
} from "antd";
import type { InputRef } from "antd/es/input";
import {
  BookOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  CloseOutlined,
  HolderOutlined,
  HomeOutlined,
  QuestionCircleOutlined,
  SearchOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import {
  generatePracticeApi,
  searchConjugationApi,
  type ConjugationSearchHit,
  type PracticeAspectFilter,
  type PracticeModeId,
  type PracticeQuestion,
} from "../../api/conjugation";
import { CONJUGATION_PRACTICE, CONJUGATION_TOPIC } from "../../gameCatalog";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import {
  gradeConjugationAnswer,
  type ConjugationGradeOptions,
} from "../../conjugation/normalizeAnswer";
import {
  loadPracticeGradeOptions,
  savePracticeGradeOptions,
} from "../../conjugation/practiceGradeSettings";
import {
  getPracticeScoreFeedback,
  practiceScoreRingColor,
} from "../../conjugation/practiceScoreFeedback";
import { buildPracticeRevisionAdvice } from "../../conjugation/practiceRevisionTips";
import {
  conjugationHubSearchParams,
  verboxSearchParams,
} from "./conjugationNav";

const PRACTICE_MODES: { id: PracticeModeId; label: string }[] = [
  { id: "indicative", label: "Indicatif" },
  { id: "conditional", label: "Conditionnel" },
  { id: "subjunctive", label: "Subjonctif" },
  { id: "imperative", label: "Impératif" },
];

const QUESTION_COUNTS = [10, 20, 30, 40, 50] as const;

type Phase = "setup" | "play" | "score";

function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= list.length ||
    to >= list.length
  )
    return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
}

export function ConjugationPracticeView() {
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ??
    selection?.groupe.label;

  const [phase, setPhase] = useState<Phase>("setup");
  const [setupStep, setSetupStep] = useState(0);

  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<ConjugationSearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [verbs, setVerbs] = useState<string[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const dragIndexRef = useRef<number | null>(null);

  const [modes, setModes] = useState<PracticeModeId[]>(["indicative"]);
  const [aspect, setAspect] = useState<PracticeAspectFilter>("both");
  const [count, setCount] = useState<(typeof QUESTION_COUNTS)[number]>(10);

  const [generating, setGenerating] = useState(false);
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  /** Denominator for the session score (unchanged during error retries). */
  const [sessionTotal, setSessionTotal] = useState(0);
  const [isRetry, setIsRetry] = useState(false);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedQuestions, setMissedQuestions] = useState<PracticeQuestion[]>(
    [],
  );
  const [lastOk, setLastOk] = useState<boolean | null>(null);
  const [gradeOptions, setGradeOptions] = useState<ConjugationGradeOptions>(
    () => loadPracticeGradeOptions(),
  );
  const primaryActionRef = useRef<HTMLButtonElement | null>(null);
  const answerInputRef = useRef<InputRef | null>(null);

  const setGradeOption = <K extends keyof ConjugationGradeOptions>(
    key: K,
    value: ConjugationGradeOptions[K],
  ) => {
    setGradeOptions((prev) => {
      const next = { ...prev, [key]: value };
      savePracticeGradeOptions(next);
      return next;
    });
  };

  useEffect(() => {
    const q = query.trim();
    if (q.length < 1) {
      setHits([]);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setSearching(true);
      void searchConjugationApi(q, 24)
        .then((next) => {
          if (!cancelled) setHits(next);
        })
        .catch(() => {
          if (!cancelled) setHits([]);
        })
        .finally(() => {
          if (!cancelled) setSearching(false);
        });
    }, 220);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const options = useMemo(
    () =>
      hits.map((hit) => ({
        value: hit.infinitive,
        label: (
          <div className="lexigo-conjugation-hit">
            <span className="lexigo-conjugation-hit-inf">{hit.infinitive}</span>
            {hit.match === "form" && hit.matchedForm ? (
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                forme : {hit.matchedForm}
              </Typography.Text>
            ) : null}
          </div>
        ),
      })),
    [hits],
  );

  const current = questions[index] ?? null;

  const scoreTotal = sessionTotal;
  const scorePercent =
    scoreTotal > 0 ? Math.round((100 * correctCount) / scoreTotal) : 0;
  const scoreFeedback = useMemo(
    () =>
      getPracticeScoreFeedback(
        correctCount,
        scoreTotal,
        correctCount * 17 + scoreTotal * 3,
      ),
    [correctCount, scoreTotal],
  );
  const revisionAdvice = useMemo(
    () => buildPracticeRevisionAdvice(missedQuestions, scoreFeedback.tone),
    [missedQuestions, scoreFeedback.tone],
  );
  const verboxSearch = useMemo(
    () => (selection ? `?${verboxSearchParams(selection).toString()}` : ""),
    [selection],
  );

  const addVerb = (infinitive: string) => {
    const v = infinitive.trim().toLowerCase();
    if (!v) return;
    setVerbs((prev) => (prev.includes(v) ? prev : [...prev, v]));
    setQuery("");
    setHits([]);
  };

  const removeVerb = (infinitive: string) => {
    setVerbs((prev) => prev.filter((v) => v !== infinitive));
  };

  const canGenerate = verbs.length > 0 && modes.length > 0;

  const onGenerate = async () => {
    if (!canGenerate) {
      void message.warning("Ajoutez des verbes et au moins un mode.");
      return;
    }
    setGenerating(true);
    try {
      const next = await generatePracticeApi({
        infinitives: verbs,
        modes,
        aspect,
        count,
      });
      if (next.length === 0) {
        void message.error("Aucune question générée.");
        return;
      }
      setQuestions(next);
      setSessionTotal(next.length);
      setIsRetry(false);
      setIndex(0);
      setAnswer("");
      setRevealed(false);
      setCorrectCount(0);
      setMissedQuestions([]);
      setLastOk(null);
      setPhase("play");
    } catch (err: unknown) {
      void message.error(
        err instanceof Error ? err.message : "Génération impossible",
      );
    } finally {
      setGenerating(false);
    }
  };

  const onRetryMissed = () => {
    if (missedQuestions.length === 0) return;
    setQuestions([...missedQuestions]);
    setMissedQuestions([]);
    setIsRetry(true);
    setIndex(0);
    setAnswer("");
    setRevealed(false);
    setLastOk(null);
    setPhase("play");
  };

  const onValidate = () => {
    if (!current || revealed || !answer.trim()) return;
    const ok = gradeConjugationAnswer(answer, current.expected, gradeOptions);
    setLastOk(ok);
    if (ok) {
      setCorrectCount((n) =>
        Math.min(n + 1, sessionTotal > 0 ? sessionTotal : n + 1),
      );
    } else {
      setMissedQuestions((prev) => [...prev, current]);
    }
    setRevealed(true);
  };

  const onNext = () => {
    if (index + 1 >= questions.length) {
      setIsRetry(false);
      setPhase("score");
      return;
    }
    setIndex((i) => i + 1);
    setAnswer("");
    setRevealed(false);
    setLastOk(null);
  };

  const onPlayPrimaryAction = () => {
    if (revealed) onNext();
    else onValidate();
  };

  useEffect(() => {
    if (phase !== "play") return;
    const id = window.setTimeout(() => {
      if (revealed) {
        // After Valider, focus Suivant so Enter keeps working.
        primaryActionRef.current?.focus();
      } else {
        // New card: caret already in the answer field — no click needed.
        answerInputRef.current?.focus({ preventScroll: true });
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [phase, revealed, index]);

  const onRestart = () => {
    setPhase("setup");
    setSetupStep(0);
    setQuestions([]);
    setSessionTotal(0);
    setIsRetry(false);
    setIndex(0);
    setAnswer("");
    setRevealed(false);
    setCorrectCount(0);
    setMissedQuestions([]);
    setLastOk(null);
  };

  if (!selection) return null;

  return (
    <div className="lexigo-conjugation-ref lexigo-conjugation-practice">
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
                  search: `?${conjugationHubSearchParams(selection).toString()}`,
                }}
              >
                {CONJUGATION_TOPIC.label}
              </Link>
            ),
          },
          { title: CONJUGATION_PRACTICE.label },
        ]}
      />

      <div className="lexigo-conjugation-hero">
        <Popover
          trigger="click"
          placement="bottomRight"
          title="Correction"
          content={
            <div className="lexigo-conjugation-grade-settings">
              <p className="lexigo-conjugation-grade-settings-lead">
                Par défaut, la réponse doit être exacte. Active une tolérance si
                tu veux.
              </p>
              <label className="lexigo-conjugation-grade-settings-row">
                <span>Ignorer les accents</span>
                <Switch
                  size="small"
                  checked={gradeOptions.ignoreAccents}
                  onChange={(checked) =>
                    setGradeOption("ignoreAccents", checked)
                  }
                />
              </label>
              <label className="lexigo-conjugation-grade-settings-row">
                <span>Ignorer majuscules / minuscules</span>
                <Switch
                  size="small"
                  checked={gradeOptions.ignoreCase}
                  onChange={(checked) => setGradeOption("ignoreCase", checked)}
                />
              </label>
              <label className="lexigo-conjugation-grade-settings-row">
                <span>Ignorer les espaces en trop</span>
                <Switch
                  size="small"
                  checked={gradeOptions.ignoreExtraSpaces}
                  onChange={(checked) =>
                    setGradeOption("ignoreExtraSpaces", checked)
                  }
                />
              </label>
            </div>
          }
        >
          <Button
            type="text"
            size="small"
            className="lexigo-conjugation-settings-btn"
            icon={<SettingOutlined />}
            aria-label="Réglages de correction"
          />
        </Popover>
        <div className="lexigo-conjugation-hero-inner">
          <div className="lexigo-conjugation-hero-copy">
            <span className="lexigo-conjugation-hero-kicker">
              <BookOutlined />
              Français · exercices
            </span>
            <div className="lexigo-math-catalog-header-title-row">
              <Typography.Title
                level={2}
                className="lexigo-conjugation-hero-title"
                style={{ margin: 0 }}
              >
                {CONJUGATION_PRACTICE.label}
                <span className="lexigo-title-help-slot">
                  <Popover
                    trigger="click"
                    placement="bottomLeft"
                    title="Comment utiliser Verbox Entraînement"
                    content={
                      <div className="lexigo-conjugation-help lexigo-help">
                        <p>
                          1. Prépare ta série : verbes, modes, puis nombre de
                          questions — génère et tape chaque forme.
                        </p>
                        <ul
                          className="lexigo-help-controls"
                          aria-label="Contrôles"
                        >
                          <li>
                            <span className="lexigo-help-chip" aria-hidden>
                              <SearchOutlined />
                            </span>
                            <span className="lexigo-help-control-text">
                              <strong>Verbes</strong>
                              <span>Ajouter, retirer</span>
                            </span>
                          </li>
                          <li>
                            <span className="lexigo-help-chip" aria-hidden>
                              <HolderOutlined />
                            </span>
                            <span className="lexigo-help-control-text">
                              <strong>Réordonner</strong>
                              <span>Glisser les pills</span>
                            </span>
                          </li>
                          <li>
                            <span className="lexigo-help-chip" aria-hidden>
                              <SettingOutlined />
                            </span>
                            <span className="lexigo-help-control-text">
                              <strong>Réglages</strong>
                              <span>Tolérances de correction</span>
                            </span>
                          </li>
                        </ul>
                        <p>
                          2. Choisis les modes et simples / composés, puis
                          valide chaque réponse.
                        </p>
                      </div>
                    }
                  >
                    <Button
                      type="text"
                      size="small"
                      className="lexigo-conjugation-help-btn"
                      icon={<QuestionCircleOutlined />}
                      aria-label="Comment utiliser Verbox Entraînement"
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
          <Steps
            current={setupStep}
            onChange={setSetupStep}
            items={[
              { title: "Verbes" },
              { title: "Modes" },
              { title: "Questions" },
            ]}
            style={{ marginBottom: 24 }}
          />

          {setupStep === 0 ? (
            <section className="lexigo-conjugation-practice-panel">
              <Typography.Paragraph type="secondary" style={{ marginTop: 0 }}>
                Glissez un verbe pour réordonner.
              </Typography.Paragraph>
              <div className="lexigo-conjugation-search-wrap">
                <AutoComplete
                  className="lexigo-conjugation-search"
                  options={options}
                  onSelect={(value) => addVerb(String(value))}
                  value={query}
                  onChange={setQuery}
                  style={{ width: "100%" }}
                >
                  <Input
                    size="large"
                    allowClear
                    prefix={<SearchOutlined />}
                    suffix={searching ? <Spin size="small" /> : null}
                    placeholder="Ex. être, mangeons…"
                    aria-label="Rechercher un verbe"
                    onPressEnter={() => {
                      if (hits[0]) addVerb(hits[0].infinitive);
                    }}
                  />
                </AutoComplete>
              </div>
              <div
                className="lexigo-conjugation-practice-pills"
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                }}
              >
                {verbs.length === 0 ? (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="Aucun verbe sélectionné"
                  />
                ) : (
                  verbs.map((verb, i) => (
                    <span
                      key={verb}
                      className={[
                        "lexigo-conjugation-practice-pill",
                        dragIndex === i
                          ? "lexigo-conjugation-practice-pill--dragging"
                          : "",
                        dragIndex != null && dragIndex !== i
                          ? "lexigo-conjugation-practice-pill--drop-target"
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      draggable
                      onDragStart={(e) => {
                        // Required for Firefox / some WebViews to allow drop.
                        e.dataTransfer.setData("text/plain", verb);
                        e.dataTransfer.effectAllowed = "move";
                        dragIndexRef.current = i;
                        setDragIndex(i);
                      }}
                      onDragEnter={(e) => {
                        e.preventDefault();
                        const from = dragIndexRef.current;
                        if (from == null || from === i) return;
                        setVerbs((prev) => {
                          const next = moveItem(prev, from, i);
                          dragIndexRef.current = i;
                          return next;
                        });
                        setDragIndex(i);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        e.dataTransfer.dropEffect = "move";
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        dragIndexRef.current = null;
                        setDragIndex(null);
                      }}
                      onDragEnd={() => {
                        dragIndexRef.current = null;
                        setDragIndex(null);
                      }}
                    >
                      <span
                        className="lexigo-conjugation-practice-pill-handle"
                        aria-hidden
                      >
                        <HolderOutlined />
                      </span>
                      <span className="lexigo-conjugation-practice-pill-label">
                        {verb}
                      </span>
                      <button
                        type="button"
                        className="lexigo-conjugation-practice-pill-btn lexigo-conjugation-practice-pill-btn--close"
                        aria-label={`Retirer ${verb}`}
                        draggable={false}
                        onMouseDown={(e) => e.stopPropagation()}
                        onDragStart={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeVerb(verb);
                        }}
                      >
                        <CloseOutlined />
                      </button>
                    </span>
                  ))
                )}
              </div>
              <div className="lexigo-conjugation-practice-actions">
                <Button
                  type="primary"
                  disabled={verbs.length === 0}
                  onClick={() => setSetupStep(1)}
                >
                  Continuer
                </Button>
              </div>
            </section>
          ) : null}

          {setupStep === 1 ? (
            <section className="lexigo-conjugation-practice-panel">
              <Typography.Text strong>Modes</Typography.Text>
              <Checkbox.Group
                className="lexigo-conjugation-practice-modes"
                value={modes}
                onChange={(vals) => setModes(vals as PracticeModeId[])}
                options={PRACTICE_MODES.map((m) => ({
                  label: m.label,
                  value: m.id,
                }))}
              />
              <Typography.Text
                strong
                style={{ display: "block", marginTop: 16 }}
              >
                Temps
              </Typography.Text>
              <Radio.Group
                value={aspect}
                onChange={(e) =>
                  setAspect(e.target.value as PracticeAspectFilter)
                }
                options={[
                  { label: "Simples", value: "simple" },
                  { label: "Composés", value: "compound" },
                  { label: "Les deux", value: "both" },
                ]}
              />
              <div className="lexigo-conjugation-practice-actions">
                <Space>
                  <Button onClick={() => setSetupStep(0)}>Retour</Button>
                  <Button
                    type="primary"
                    disabled={modes.length === 0}
                    onClick={() => setSetupStep(2)}
                  >
                    Continuer
                  </Button>
                </Space>
              </div>
            </section>
          ) : null}

          {setupStep === 2 ? (
            <section className="lexigo-conjugation-practice-panel">
              <Typography.Text strong>Nombre de questions</Typography.Text>
              <Radio.Group
                style={{ display: "block", marginTop: 12 }}
                value={count}
                onChange={(e) => setCount(e.target.value)}
                options={QUESTION_COUNTS.map((n) => ({
                  label: String(n),
                  value: n,
                }))}
              />
              <Typography.Paragraph
                type="secondary"
                style={{ marginTop: 16, marginBottom: 0 }}
              >
                {verbs.length} verbe{verbs.length > 1 ? "s" : ""} ·{" "}
                {modes.length} mode
                {modes.length > 1 ? "s" : ""} ·{" "}
                {aspect === "both"
                  ? "simples et composés"
                  : aspect === "simple"
                    ? "simples"
                    : "composés"}
              </Typography.Paragraph>
              <div className="lexigo-conjugation-practice-actions">
                <Space>
                  <Button onClick={() => setSetupStep(1)}>Retour</Button>
                  <Button
                    type="primary"
                    loading={generating}
                    disabled={!canGenerate}
                    onClick={() => void onGenerate()}
                  >
                    Générer
                  </Button>
                </Space>
              </div>
            </section>
          ) : null}
        </div>
      ) : null}

      {phase === "play" && current ? (
        <div className="lexigo-conjugation-practice-play">
          <div className="lexigo-conjugation-practice-progress">
            {isRetry ? "Rattrapage" : "Question"} {index + 1} /{" "}
            {questions.length}
          </div>
          <div className="lexigo-conjugation-verb lexigo-conjugation-practice-card">
            <Typography.Title
              level={4}
              className="lexigo-conjugation-mode-title"
              style={{ margin: "0 0 12px" }}
            >
              {current.modeLabel}
            </Typography.Title>
            <div className="lexigo-conjugation-practice-tense">
              {current.tenseLabel}
            </div>
            <div className="lexigo-conjugation-practice-prompt">
              <span className="lexigo-conjugation-practice-pronoun">
                {current.pronoun}
              </span>
              <span className="lexigo-conjugation-practice-inf">
                ({current.infinitive})
              </span>
            </div>
            <form
              className="lexigo-conjugation-practice-form"
              onSubmit={(e) => {
                e.preventDefault();
                onPlayPrimaryAction();
              }}
            >
              <Input
                ref={answerInputRef}
                size="large"
                className="lexigo-conjugation-practice-answer"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                readOnly={revealed}
                placeholder="Forme conjuguée…"
                aria-label="Votre réponse"
              />
              {revealed ? (
                <div
                  className={
                    lastOk
                      ? "lexigo-conjugation-practice-feedback lexigo-conjugation-practice-feedback--ok"
                      : "lexigo-conjugation-practice-feedback lexigo-conjugation-practice-feedback--ko"
                  }
                >
                  {lastOk ? (
                    <>
                      <CheckCircleFilled aria-hidden />
                      <span>Correct</span>
                    </>
                  ) : (
                    <>
                      <CloseCircleFilled aria-hidden />
                      <span>
                        Attendu : <strong>{current.expected}</strong>
                      </span>
                    </>
                  )}
                </div>
              ) : null}
              <div className="lexigo-conjugation-practice-actions">
                <Button
                  ref={primaryActionRef}
                  type="primary"
                  htmlType="submit"
                  disabled={!revealed && !answer.trim()}
                >
                  {!revealed
                    ? "Valider"
                    : index + 1 >= questions.length
                      ? "Voir le score"
                      : "Suivant"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {phase === "score" ? (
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
              <strong>{correctCount}</strong> / {scoreTotal} correct
              {correctCount > 1 ? "s" : ""}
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

            <div className="lexigo-conjugation-practice-revision">
              <Typography.Title
                level={5}
                className="lexigo-conjugation-practice-revision-title"
              >
                À réviser
              </Typography.Title>
              <Typography.Paragraph className="lexigo-conjugation-practice-revision-lead">
                {revisionAdvice.lead}
              </Typography.Paragraph>

              {revisionAdvice.tenses.length > 0 ? (
                <div className="lexigo-conjugation-practice-revision-block">
                  <div className="lexigo-conjugation-practice-revision-label">
                    Temps
                  </div>
                  <ul className="lexigo-conjugation-practice-revision-list">
                    {revisionAdvice.tenses.map((row) => (
                      <li key={row.label}>
                        <strong>{row.label}</strong>
                        <span className="lexigo-conjugation-practice-revision-count">
                          {row.count} erreur{row.count > 1 ? "s" : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {revisionAdvice.verbs.length > 0 ? (
                <div className="lexigo-conjugation-practice-revision-block">
                  <div className="lexigo-conjugation-practice-revision-label">
                    Verbes
                  </div>
                  <ul className="lexigo-conjugation-practice-revision-list">
                    {revisionAdvice.verbs.map((row) => (
                      <li key={row.infinitive}>
                        <strong>{row.infinitive}</strong>
                        <span className="lexigo-conjugation-practice-revision-count">
                          {row.count} erreur{row.count > 1 ? "s" : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {revisionAdvice.examples.length > 0 ? (
                <div className="lexigo-conjugation-practice-revision-block">
                  <div className="lexigo-conjugation-practice-revision-label">
                    Formes à revoir
                  </div>
                  <ul className="lexigo-conjugation-practice-revision-list lexigo-conjugation-practice-revision-list--examples">
                    {revisionAdvice.examples.map((ex) => (
                      <li key={`${ex.context}-${ex.form}`}>
                        <em>{ex.form}</em>
                        <span className="lexigo-conjugation-practice-revision-context">
                          {ex.context}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {missedQuestions.length > 0 ? (
                <Typography.Paragraph className="lexigo-conjugation-practice-revision-tip">
                  Relance les formes ratées pour améliorer ton score
                  {verboxSearch ? (
                    <>
                      {" "}
                      — ou ouvre{" "}
                      <Link to={{ pathname: "/", search: verboxSearch }}>
                        Verbox
                      </Link>{" "}
                      pour les revoir d’abord
                    </>
                  ) : null}
                  .
                </Typography.Paragraph>
              ) : null}
            </div>

            <div className="lexigo-conjugation-practice-actions lexigo-conjugation-practice-score-actions">
              {missedQuestions.length > 0 ? (
                <Button type="primary" size="large" onClick={onRetryMissed}>
                  Retravailler les erreurs ({missedQuestions.length})
                </Button>
              ) : null}
              <Button
                type={missedQuestions.length > 0 ? "default" : "primary"}
                size="large"
                onClick={onRestart}
              >
                Nouvel entraînement
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
