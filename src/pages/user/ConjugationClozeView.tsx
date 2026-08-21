import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Breadcrumb,
  Button,
  Card,
  Input,
  Popover,
  Progress,
  Radio,
  Space,
  Switch,
  Tag,
  Typography,
  message,
} from "antd";
import {
  BookOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  FormOutlined,
  HomeOutlined,
  QuestionCircleOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { CONJUGATION_CLOZE, CONJUGATION_TOPIC } from "../../gameCatalog";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import {
  blankCountInParagraphs,
  CLASSIC_CLOZE_DIFFICULTY_LABELS,
  CLASSIC_CLOZE_DIFFICULTY_ORDER,
  getClassicClozeText,
  glossaryForParagraphs,
  listClassicClozeTexts,
  type ClassicClozeBlank,
  type ClassicClozeDifficulty,
  type ClassicClozeParagraph,
  type ClassicClozeText,
} from "../../conjugation/classicClozeCorpus";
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
import {
  conjugationHubSearchParams,
  verboxSearchParams,
} from "./conjugationNav";

type Phase = "setup" | "play" | "score";

const PARAGRAPH_COUNTS = [2, 3, 4, 5] as const;

export function ConjugationClozeView() {
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ??
    selection?.groupe.label;

  const catalog = useMemo(() => listClassicClozeTexts(), []);
  const catalogByDifficulty = useMemo(() => {
    const groups: Record<ClassicClozeDifficulty, typeof catalog> = {
      facile: [],
      moyen: [],
      difficile: [],
    };
    for (const item of catalog) groups[item.difficulty].push(item);
    return groups;
  }, [catalog]);
  const [phase, setPhase] = useState<Phase>("setup");
  const [setupStep, setSetupStep] = useState(0);
  const [textId, setTextId] = useState<string | null>(catalog[0]?.id ?? null);
  const [paragraphCount, setParagraphCount] =
    useState<(typeof PARAGRAPH_COUNTS)[number]>(3);

  const [activeText, setActiveText] = useState<ClassicClozeText | null>(null);
  const [paragraphs, setParagraphs] = useState<ClassicClozeParagraph[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState(false);
  const [resultById, setResultById] = useState<Record<string, boolean>>({});
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [missedBlanks, setMissedBlanks] = useState<ClassicClozeBlank[]>([]);

  const [gradeOptions, setGradeOptions] = useState<ConjugationGradeOptions>(
    () => loadPracticeGradeOptions(),
  );

  const selectedMeta = catalog.find((t) => t.id === textId) ?? null;
  const verboxSearch = selection
    ? `?${verboxSearchParams(selection).toString()}`
    : "";
  const activeGlossary = useMemo(
    () => (activeText ? glossaryForParagraphs(activeText, paragraphs) : []),
    [activeText, paragraphs],
  );

  const difficultyTagColor = (d: ClassicClozeDifficulty) => {
    if (d === "facile") return "success";
    if (d === "moyen") return "warning";
    return "error";
  };

  const scorePercent =
    sessionTotal > 0 ? Math.round((100 * correctCount) / sessionTotal) : 0;
  const scoreFeedback = useMemo(
    () =>
      getPracticeScoreFeedback(
        correctCount,
        sessionTotal,
        correctCount * 17 + sessionTotal * 3,
      ),
    [correctCount, sessionTotal],
  );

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

  const allBlankIds = useMemo(() => {
    const ids: string[] = [];
    for (const p of paragraphs) {
      for (const s of p.segments) if (s.type === "blank") ids.push(s.blank.id);
    }
    return ids;
  }, [paragraphs]);

  const onStart = () => {
    if (!textId) {
      void message.warning("Choisis un texte.");
      return;
    }
    const full = getClassicClozeText(textId);
    if (!full) {
      void message.error("Texte introuvable.");
      return;
    }
    const slice = full.paragraphs.slice(0, paragraphCount);
    const total = blankCountInParagraphs(slice);
    if (total === 0) {
      void message.error("Aucun trou dans ces paragraphes.");
      return;
    }
    setActiveText(full);
    setParagraphs(slice);
    setAnswers({});
    setRevealed(false);
    setResultById({});
    setCorrectCount(0);
    setMissedBlanks([]);
    setSessionTotal(total);
    setPhase("play");
  };

  const onValidate = () => {
    if (revealed) return;
    const empty = allBlankIds.some((id) => !String(answers[id] ?? "").trim());
    if (empty) {
      void message.warning("Remplis tous les trous avant de valider.");
      return;
    }
    const nextResults: Record<string, boolean> = {};
    const missed: ClassicClozeBlank[] = [];
    for (const p of paragraphs) {
      for (const s of p.segments) {
        if (s.type !== "blank") continue;
        const ok = gradeConjugationAnswer(
          answers[s.blank.id] ?? "",
          s.blank.expected,
          gradeOptions,
        );
        nextResults[s.blank.id] = ok;
        if (!ok) missed.push(s.blank);
      }
    }
    setResultById(nextResults);
    setMissedBlanks(missed);
    setCorrectCount(sessionTotal - missed.length);
    setRevealed(true);
  };

  const onSeeScore = () => setPhase("score");

  const onRetryMissed = () => {
    if (missedBlanks.length === 0 || !activeText) return;
    const keepIds = new Set(missedBlanks.map((b) => b.id));
    const nextParagraphs = paragraphs
      .map((p) => ({
        ...p,
        segments: p.segments.map((s) => {
          if (s.type !== "blank") return s;
          if (keepIds.has(s.blank.id)) return s;
          return { type: "text" as const, value: s.blank.expected };
        }),
      }))
      .filter((p) => p.segments.some((s) => s.type === "blank"));

    const nextAnswers: Record<string, string> = {};
    for (const b of missedBlanks) nextAnswers[b.id] = "";

    setParagraphs(nextParagraphs);
    setAnswers(nextAnswers);
    setRevealed(false);
    setResultById({});
    setMissedBlanks([]);
    setPhase("play");
  };

  const onRestart = () => {
    setPhase("setup");
    setSetupStep(0);
    setActiveText(null);
    setParagraphs([]);
    setAnswers({});
    setRevealed(false);
    setResultById({});
    setCorrectCount(0);
    setSessionTotal(0);
    setMissedBlanks([]);
  };

  if (!selection) return null;

  return (
    <div className="lexigo-conjugation-ref lexigo-conjugation-practice lexigo-conjugation-cloze">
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
          { title: CONJUGATION_CLOZE.label },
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
              <FormOutlined />
              Français · textes classiques
            </span>
            <div className="lexigo-math-catalog-header-title-row">
              <Typography.Title
                level={2}
                className="lexigo-conjugation-hero-title"
                style={{ margin: 0 }}
              >
                {CONJUGATION_CLOZE.label}
                <span className="lexigo-title-help-slot">
                  <Popover
                    trigger="click"
                    placement="bottomLeft"
                    title={`Comment utiliser ${CONJUGATION_CLOZE.label}`}
                    content={
                      <div className="lexigo-conjugation-help lexigo-help">
                        <p>
                          1. Clique un extrait (difficulté selon mots rares et
                          structure) : tu passes directement au choix des
                          paragraphes (2 à 5).
                        </p>
                        <ul
                          className="lexigo-help-controls"
                          aria-label="Contrôles"
                        >
                          <li>
                            <span className="lexigo-help-chip" aria-hidden>
                              <BookOutlined />
                            </span>
                            <span className="lexigo-help-control-text">
                              <strong>Texte</strong>
                              <span>Extrait classé par difficulté</span>
                            </span>
                          </li>
                          <li>
                            <span className="lexigo-help-chip" aria-hidden>
                              <FormOutlined />
                            </span>
                            <span className="lexigo-help-control-text">
                              <strong>Trous</strong>
                              <span>Infinitif · temps indiqué</span>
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
                          <li>
                            <span
                              className="lexigo-help-chip lexigo-help-chip--accent"
                              aria-hidden
                            >
                              *
                            </span>
                            <span className="lexigo-help-control-text">
                              <strong>Mots rares</strong>
                              <span>Définitions sous le texte</span>
                            </span>
                          </li>
                        </ul>
                        <p>
                          2. Remplis les trous (verbe + temps), puis valide pour
                          voir ton score.
                        </p>
                      </div>
                    }
                  >
                    <Button
                      type="text"
                      size="small"
                      className="lexigo-conjugation-help-btn"
                      icon={<QuestionCircleOutlined />}
                      aria-label={`Comment utiliser ${CONJUGATION_CLOZE.label}`}
                    />
                  </Popover>
                </span>
              </Typography.Title>
            </div>
            <Typography.Paragraph
              type="secondary"
              style={{ margin: "8px 0 0", fontSize: 15 }}
            >
              Chaque trou indique l’infinitif et le temps (présent, imparfait,
              passé simple…).
            </Typography.Paragraph>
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
              1. Texte
            </Button>
            <Button
              type={setupStep === 1 ? "primary" : "default"}
              disabled={!textId}
              onClick={() => setSetupStep(1)}
            >
              2. Paragraphes
            </Button>
          </div>

          {setupStep === 0 ? (
            <section className="lexigo-conjugation-practice-panel">
              <Typography.Paragraph type="secondary" style={{ marginTop: 0 }}>
                Classement selon les mots/verbes rares et la structure des
                phrases — un clic ouvre le choix des paragraphes.
              </Typography.Paragraph>
              {CLASSIC_CLOZE_DIFFICULTY_ORDER.map((level) => {
                const items = catalogByDifficulty[level];
                if (items.length === 0) return null;
                const blurb =
                  level === "facile"
                    ? "Phrases plutôt courtes, vocabulaire courant"
                    : level === "moyen"
                      ? "Relatives, passé simple, quelques mots littéraires"
                      : "Poésie, archaïsmes, tournures complexes";
                return (
                  <div
                    key={level}
                    className="lexigo-conjugation-cloze-difficulty-block"
                  >
                    <div className="lexigo-conjugation-cloze-difficulty-heading">
                      <Tag color={difficultyTagColor(level)}>
                        {CLASSIC_CLOZE_DIFFICULTY_LABELS[level]}
                      </Tag>
                      <Typography.Text type="secondary">
                        {blurb} · {items.length} texte
                        {items.length > 1 ? "s" : ""}
                      </Typography.Text>
                    </div>
                    <div className="lexigo-conjugation-cloze-text-grid">
                      {items.map((item) => (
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
                          onClick={() => {
                            setTextId(item.id);
                            setSetupStep(1);
                          }}
                        >
                          {textId === item.id ? (
                            <CheckCircleFilled
                              className="lexigo-conjugation-cloze-text-card-check"
                              aria-label="Texte sélectionné"
                            />
                          ) : null}
                          <Typography.Text strong>{item.title}</Typography.Text>
                          <div className="lexigo-conjugation-cloze-text-meta">
                            {item.author}
                            <span aria-hidden> · </span>
                            {item.work}
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                );
              })}
            </section>
          ) : null}

          {setupStep === 1 ? (
            <section className="lexigo-conjugation-practice-panel">
              <Typography.Paragraph type="secondary" style={{ marginTop: 0 }}>
                {selectedMeta ? (
                  <>
                    <BookOutlined /> {selectedMeta.title}{" "}
                    <Tag color={difficultyTagColor(selectedMeta.difficulty)}>
                      {CLASSIC_CLOZE_DIFFICULTY_LABELS[selectedMeta.difficulty]}
                    </Tag>{" "}
                    — combien de paragraphes ?
                  </>
                ) : (
                  "Combien de paragraphes ?"
                )}
              </Typography.Paragraph>
              <Radio.Group
                value={paragraphCount}
                onChange={(e) => setParagraphCount(e.target.value)}
                optionType="button"
                buttonStyle="solid"
                options={PARAGRAPH_COUNTS.map((n) => ({
                  value: n,
                  label: `${n} paragraphe${n > 1 ? "s" : ""}`,
                }))}
              />
              <div className="lexigo-conjugation-practice-actions">
                <Space>
                  <Button onClick={() => setSetupStep(0)}>Retour</Button>
                  <Button type="primary" onClick={onStart}>
                    Commencer
                  </Button>
                </Space>
              </div>
            </section>
          ) : null}
        </div>
      ) : null}

      {phase === "play" && activeText ? (
        <div className="lexigo-conjugation-practice-play">
          <div className="lexigo-conjugation-verb lexigo-conjugation-practice-card">
            <Typography.Title level={4} style={{ margin: "0 0 4px" }}>
              {activeText.title}{" "}
              <Tag color={difficultyTagColor(activeText.difficulty)}>
                {CLASSIC_CLOZE_DIFFICULTY_LABELS[activeText.difficulty]}
              </Tag>
            </Typography.Title>
            <Typography.Paragraph
              type="secondary"
              style={{ margin: "0 0 16px" }}
            >
              {activeText.author} — {activeText.work}
            </Typography.Paragraph>

            <div className="lexigo-conjugation-cloze-passage">
              {paragraphs.map((p) => (
                <p key={p.id} className="lexigo-conjugation-cloze-paragraph">
                  {p.segments.map((seg, i) => {
                    if (seg.type === "text") {
                      return <span key={`${p.id}-t${i}`}>{seg.value}</span>;
                    }
                    const ok = resultById[seg.blank.id];
                    return (
                      <span
                        key={seg.blank.id}
                        className="lexigo-conjugation-cloze-blank-wrap"
                      >
                        <Input
                          className={[
                            "lexigo-conjugation-practice-cloze-input",
                            revealed && ok === true
                              ? "lexigo-conjugation-cloze-input--ok"
                              : "",
                            revealed && ok === false
                              ? "lexigo-conjugation-cloze-input--ko"
                              : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                          size="middle"
                          value={answers[seg.blank.id] ?? ""}
                          onChange={(e) =>
                            setAnswers((prev) => ({
                              ...prev,
                              [seg.blank.id]: e.target.value,
                            }))
                          }
                          readOnly={revealed}
                          placeholder="…"
                          aria-label={
                            seg.blank.tenseLabel
                              ? `Trou : verbe ${seg.blank.hint}, ${seg.blank.tenseLabel}`
                              : `Trou : verbe ${seg.blank.hint}`
                          }
                        />
                        <span className="lexigo-conjugation-cloze-hint">
                          ({seg.blank.hint}
                          {seg.blank.tenseLabel
                            ? ` · ${seg.blank.tenseLabel}`
                            : ""}
                          {seg.blank.rare ? "*" : ""})
                        </span>
                        {revealed && ok === false ? (
                          <span className="lexigo-conjugation-cloze-expected">
                            → {seg.blank.expected}
                            {seg.blank.rare ? "*" : ""}
                          </span>
                        ) : null}
                      </span>
                    );
                  })}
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

            {revealed ? (
              <div
                className={
                  missedBlanks.length === 0
                    ? "lexigo-conjugation-practice-feedback lexigo-conjugation-practice-feedback--ok"
                    : "lexigo-conjugation-practice-feedback lexigo-conjugation-practice-feedback--ko"
                }
              >
                {missedBlanks.length === 0 ? (
                  <>
                    <CheckCircleFilled aria-hidden />
                    <span>Bravo — tous les trous sont justes.</span>
                  </>
                ) : (
                  <>
                    <CloseCircleFilled aria-hidden />
                    <span>
                      {correctCount} / {sessionTotal} juste
                      {correctCount > 1 ? "s" : ""} — regarde les corrections en
                      rouge.
                    </span>
                  </>
                )}
              </div>
            ) : null}

            <div className="lexigo-conjugation-practice-actions">
              {!revealed ? (
                <Button type="primary" size="large" onClick={onValidate}>
                  Valider
                </Button>
              ) : (
                <Button type="primary" size="large" onClick={onSeeScore}>
                  Voir le score
                </Button>
              )}
            </div>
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
              <strong>{correctCount}</strong> / {sessionTotal} forme
              {sessionTotal > 1 ? "s" : ""} correcte
              {sessionTotal > 1 ? "s" : ""}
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

            {missedBlanks.length > 0 ? (
              <div className="lexigo-conjugation-practice-revision">
                <Typography.Title
                  level={5}
                  className="lexigo-conjugation-practice-revision-title"
                >
                  À réviser
                </Typography.Title>
                <ul className="lexigo-conjugation-practice-revision-list lexigo-conjugation-practice-revision-list--examples">
                  {missedBlanks.slice(0, 8).map((b) => (
                    <li key={b.id}>
                      <em>{b.expected}</em>
                      <span className="lexigo-conjugation-practice-revision-context">
                        infinitif : {b.hint}
                      </span>
                    </li>
                  ))}
                </ul>
                {verboxSearch ? (
                  <Typography.Paragraph className="lexigo-conjugation-practice-revision-tip">
                    Astuce : ouvre{" "}
                    <Link to={{ pathname: "/", search: verboxSearch }}>
                      Verbox
                    </Link>{" "}
                    pour revoir ces verbes.
                  </Typography.Paragraph>
                ) : null}
              </div>
            ) : null}

            <div className="lexigo-conjugation-practice-actions lexigo-conjugation-practice-score-actions">
              {missedBlanks.length > 0 ? (
                <Button type="primary" size="large" onClick={onRetryMissed}>
                  Retravailler les erreurs ({missedBlanks.length})
                </Button>
              ) : null}
              <Button
                type={missedBlanks.length > 0 ? "default" : "primary"}
                size="large"
                onClick={onRestart}
              >
                Nouvel exercice
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
