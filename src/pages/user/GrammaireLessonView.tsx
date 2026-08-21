import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Breadcrumb,
  Button,
  Popover,
  Progress,
  Steps,
  Typography,
  message,
} from "antd";
import {
  HomeOutlined,
  LeftOutlined,
  LikeOutlined,
  PauseCircleOutlined,
  QuestionCircleOutlined,
  ReadOutlined,
  RightOutlined,
  SoundOutlined,
} from "@ant-design/icons";
import { BarbellOutlined } from "../../components/BarbellOutlined";
import {
  fetchDictationEdgeTtsMp3,
  playDictationMp3Blob,
} from "../../api/dictationTts";
import { GRAMMAIRE_TOPIC } from "../../gameCatalog";
import {
  getGrammaireLesson,
  listGrammaireLessons,
  type GrammaireLessonSection,
} from "../../francais/grammaire/grammaireCourse";
import { CourseLessonTableView } from "../../francais/CourseLessonTableView";
import { QuizChoiceButtons } from "../../components/QuizChoiceButtons";
import {
  ExerciseFeedbackToast,
  pickExerciseFeedback,
  useExerciseFeedbackToast,
} from "../../components/ExerciseFeedbackToast";
import { courseTableSpeechText } from "../../francais/courseLessonTable";
import {
  renderTextesEmphasis,
  stripTextesEmphasis,
} from "../../francais/textes/renderTextesEmphasis";
import {
  getGrammaireExercise,
  gradeGrammaireQuiz,
  listGrammaireExercises,
} from "../../francais/grammaire/grammaireQuiz";
import { emphasizeQuotedTargetInExcerpt } from "../../francais/grammaire/emphasizeQuizExcerpt";
import {
  getPracticeScoreFeedback,
  practiceScoreRingColor,
} from "../../conjugation/practiceScoreFeedback";
import { shuffledQuizChoices } from "../../francais/textes/genresRecognitionQuiz";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import { GrammaireAnalyzeExercise } from "./GrammaireAnalyzeExercise";
import { GrammaireSortMatchExercise } from "./GrammaireSortMatchExercise";
import { GrammaireWordClassTagExercise } from "./GrammaireWordClassTagExercise";
import {
  grammaireCoursSearchParams,
  grammaireHubSearchParams,
} from "./grammaireNav";

function grammaireSectionSpeechText(section: GrammaireLessonSection): string {
  const chunks: string[] = [section.title];
  for (const p of section.body) {
    const plain = stripTextesEmphasis(p).trim();
    if (plain) chunks.push(plain);
  }
  if (section.quote) {
    const q = stripTextesEmphasis(section.quote).trim();
    if (q) chunks.push(q);
  }
  if (section.bullets) {
    for (const b of section.bullets) {
      const plain = stripTextesEmphasis(b).trim();
      if (plain) chunks.push(plain);
    }
  }
  if (section.table) {
    chunks.push(stripTextesEmphasis(courseTableSpeechText(section.table)));
  }
  return chunks.join(". ").replace(/\s+/g, " ").trim();
}

/** Cours Grammaire — leçon par étapes ; exercice hors stepper. */
export function GrammaireLessonView() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ??
    selection?.groupe.label;

  const lessonId = searchParams.get("lecon")?.trim() ?? "";
  const exerciceParam = searchParams.get("exercice")?.trim() || null;
  const exerciceFromUrl = Boolean(exerciceParam);
  const lesson = lessonId ? getGrammaireLesson(lessonId) : undefined;
  const exercise = lessonId
    ? getGrammaireExercise(lessonId, exerciceParam)
    : undefined;
  const quiz = exercise?.kind === "qcm" ? exercise.quiz : undefined;
  const analyzeQuiz = exercise?.kind === "analyze" ? exercise.quiz : undefined;
  const sortMatchQuiz =
    exercise?.kind === "sortMatch" ? exercise.quiz : undefined;
  const wordClassTagQuiz =
    exercise?.kind === "wordClassTag" ? exercise.quiz : undefined;
  const [step, setStep] = useState(0);
  const [showExercise, setShowExercise] = useState(false);
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [itemChecked, setItemChecked] = useState(false);
  const [finished, setFinished] = useState(false);
  const [sectionSpeaking, setSectionSpeaking] = useState(false);
  const sectionSpeakAbortRef = useRef<AbortController | null>(null);
  const sectionAudioRef = useRef<HTMLAudioElement | null>(null);
  const {
    feedbackVisible,
    feedbackOk,
    feedbackText,
    feedbackCelebrate,
    showFeedback,
    hideFeedback,
  } = useExerciseFeedbackToast({ celebrateOnOk: true });

  const stopSectionSpeech = () => {
    sectionSpeakAbortRef.current?.abort();
    sectionSpeakAbortRef.current = null;
    if (sectionAudioRef.current) {
      sectionAudioRef.current.pause();
      sectionAudioRef.current = null;
    }
    setSectionSpeaking(false);
  };

  const playSectionSpeech = async (section: GrammaireLessonSection) => {
    const text = grammaireSectionSpeechText(section);
    if (!text) return;
    stopSectionSpeech();
    const abort = new AbortController();
    sectionSpeakAbortRef.current = abort;
    setSectionSpeaking(true);
    try {
      const blob = await fetchDictationEdgeTtsMp3({
        text,
        rate: 1.1,
        signal: abort.signal,
      });
      if (abort.signal.aborted) return;
      await playDictationMp3Blob(blob, {
        signal: abort.signal,
        onAudio: (audio) => {
          sectionAudioRef.current = audio;
        },
      });
    } catch (err) {
      if (!abort.signal.aborted) {
        const msg = err instanceof Error ? err.message : "Lecture impossible";
        message.error(msg);
      }
    } finally {
      if (sectionSpeakAbortRef.current === abort) {
        sectionSpeakAbortRef.current = null;
        sectionAudioRef.current = null;
        setSectionSpeaking(false);
      }
    }
  };

  useEffect(() => {
    setStep(0);
    setShowExercise(exerciceFromUrl);
    setExerciseIndex(0);
    setAnswers({});
    setItemChecked(false);
    setFinished(false);
    stopSectionSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset on lesson / exercice URL only
  }, [lessonId, exerciceParam, exerciceFromUrl]);

  useEffect(() => {
    stopSectionSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stop audio when changing step or leaving course
  }, [step, showExercise]);

  useEffect(() => () => stopSectionSpeech(), []);

  if (!selection) return null;

  const hubParams = grammaireHubSearchParams(selection);
  const backToExercises = () => {
    navigate({ pathname: "/", search: `?${hubParams.toString()}` });
  };
  const classeKey = selection.classe.key;

  if (!lesson) {
    return (
      <div className="lexigo-math-catalog lexigo-textes-lesson">
        <Typography.Paragraph type="secondary">
          Leçon introuvable.{" "}
          <Link to={{ pathname: "/", search: `?${hubParams.toString()}` }}>
            Retour à {GRAMMAIRE_TOPIC.label}
          </Link>
        </Typography.Paragraph>
      </div>
    );
  }

  const lessonAllowedForClasse =
    !lesson.classeKeys ||
    lesson.classeKeys.length === 0 ||
    lesson.classeKeys.includes(classeKey);

  if (!lessonAllowedForClasse) {
    return (
      <div className="lexigo-math-catalog lexigo-textes-lesson">
        <Typography.Paragraph type="secondary">
          Ce cours n’est pas proposé pour {selection.classe.label}.{" "}
          <Link to={{ pathname: "/", search: `?${hubParams.toString()}` }}>
            Retour à {GRAMMAIRE_TOPIC.label}
          </Link>
        </Typography.Paragraph>
      </div>
    );
  }

  const lessons = listGrammaireLessons(classeKey);
  const lessonIndex = lessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = lessonIndex > 0 ? lessons[lessonIndex - 1] : null;
  const nextLesson =
    lessonIndex >= 0 && lessonIndex < lessons.length - 1
      ? lessons[lessonIndex + 1]
      : null;

  const sectionCount = lesson.sections.length;
  const hasQuiz = listGrammaireExercises(lesson.id).length > 0;
  const currentStep = Math.min(
    Math.max(step, 0),
    Math.max(sectionCount - 1, 0),
  );
  const section = lesson.sections[currentStep];
  const isFirstStep = currentStep <= 0;
  const isLastStep = currentStep >= sectionCount - 1;

  const quizResult =
    finished && quiz ? gradeGrammaireQuiz(quiz.items, answers) : null;
  const quizPercent =
    quizResult && quizResult.total > 0
      ? Math.round((100 * quizResult.score) / quizResult.total)
      : 0;
  const quizScoreFeedback = useMemo(() => {
    if (!quizResult) return null;
    return getPracticeScoreFeedback(
      quizResult.score,
      quizResult.total,
      quizPercent + quizResult.score,
    );
  }, [quizResult, quizPercent]);

  const openExercise = () => {
    hideFeedback();
    setShowExercise(true);
    setExerciseIndex(0);
    setAnswers({});
    setItemChecked(false);
    setFinished(false);
  };

  if (showExercise && sortMatchQuiz) {
    return (
      <div className="lexigo-conjugation-ref lexigo-textes-lesson lexigo-textes-exercise">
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
                  to={{ pathname: "/", search: `?${hubParams.toString()}` }}
                >
                  {GRAMMAIRE_TOPIC.label}
                </Link>
              ),
            },
            {
              title: (
                <Typography.Link onClick={() => setShowExercise(false)}>
                  {lesson.title}
                </Typography.Link>
              ),
            },
            { title: "Exercice" },
          ]}
        />

        <div className="lexigo-math-catalog-header">
          <div className="lexigo-math-catalog-header-title-row">
            <Typography.Title
              level={2}
              className="lexigo-conjugation-hero-title"
              style={{ margin: 0 }}
            >
              {sortMatchQuiz.title}
              <span className="lexigo-title-help-slot">
                <Popover
                  trigger="click"
                  placement="bottomLeft"
                  title="Comment utiliser l’exercice"
                  content={
                    <div
                      className="lexigo-conjugation-help lexigo-help"
                      style={{ maxWidth: 300 }}
                    >
                      <p>{sortMatchQuiz.intro}</p>
                      <p>1. Lis la consigne de l’écran.</p>
                      <p>
                        2. Glisse ou clique les mots vers le bon bac. Tu peux
                        les recliquer et les bouger avant de valider.
                      </p>
                      <p>
                        3. Valide. Si ce n’est pas juste, clique Modifier pour
                        corriger.
                      </p>
                      <div
                        className="lexigo-help-controls"
                        style={{ marginTop: 12 }}
                      >
                        <div className="lexigo-help-control">
                          <span className="lexigo-help-chip" aria-hidden>
                            <span style={{ fontSize: 11, fontWeight: 600 }}>
                              ↔
                            </span>
                          </span>
                          <span className="lexigo-help-control-text">
                            <strong>Glisser</strong>
                            <span>Depuis la banque ou un emplacement</span>
                          </span>
                        </div>
                        <div className="lexigo-help-control">
                          <span className="lexigo-help-chip" aria-hidden>
                            <span style={{ fontSize: 11, fontWeight: 600 }}>
                              ↓
                            </span>
                          </span>
                          <span className="lexigo-help-control-text">
                            <strong>Déposer / recliquer</strong>
                            <span>
                              Bouger avant Valider ; double-clic = banque
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>
                  }
                >
                  <Button
                    type="text"
                    size="small"
                    className="lexigo-conjugation-help-btn"
                    icon={<QuestionCircleOutlined />}
                    aria-label="Comment utiliser l’exercice"
                  />
                </Popover>
              </span>
            </Typography.Title>
          </div>
        </div>

        <div className="lexigo-geometry-lesson-body">
          <GrammaireSortMatchExercise
            key={`${lesson.id}-${sortMatchQuiz.id}-${exerciceParam ?? "default"}`}
            quiz={sortMatchQuiz}
            onExit={() => setShowExercise(false)}
            onBackToExercises={backToExercises}
          />
        </div>
      </div>
    );
  }

  if (showExercise && wordClassTagQuiz) {
    return (
      <div className="lexigo-conjugation-ref lexigo-textes-lesson lexigo-textes-exercise">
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
                  to={{ pathname: "/", search: `?${hubParams.toString()}` }}
                >
                  {GRAMMAIRE_TOPIC.label}
                </Link>
              ),
            },
            {
              title: (
                <Typography.Link onClick={() => setShowExercise(false)}>
                  {lesson.title}
                </Typography.Link>
              ),
            },
            { title: "Exercice" },
          ]}
        />

        <div className="lexigo-math-catalog-header">
          <div className="lexigo-math-catalog-header-title-row">
            <Typography.Title
              level={2}
              className="lexigo-conjugation-hero-title"
              style={{ margin: 0 }}
            >
              {wordClassTagQuiz.title}
              <span className="lexigo-title-help-slot">
                <Popover
                  trigger="click"
                  placement="bottomLeft"
                  title="Comment utiliser l’exercice"
                  content={
                    <div
                      className="lexigo-conjugation-help lexigo-help"
                      style={{ maxWidth: 300 }}
                    >
                      <p>{wordClassTagQuiz.intro}</p>
                      <p>
                        1. Lis le paragraphe : les mots entourés demandent une
                        classe.
                      </p>
                      <p>
                        2. Glisse ou clique une étiquette, puis dépose-la sur le
                        mot. Tu peux réutiliser la même étiquette.
                      </p>
                      <p>
                        3. Valide. Si ce n’est pas juste, clique Modifier pour
                        corriger.
                      </p>
                      <div
                        className="lexigo-help-controls"
                        style={{ marginTop: 12 }}
                      >
                        <div className="lexigo-help-control">
                          <span className="lexigo-help-chip" aria-hidden>
                            <LikeOutlined />
                          </span>
                          <span className="lexigo-help-control-text">
                            <strong>Valider</strong>
                            <span>Quand tous les mots sont étiquetés</span>
                          </span>
                        </div>
                        <div className="lexigo-help-control">
                          <span className="lexigo-help-chip" aria-hidden>
                            <ReadOutlined />
                          </span>
                          <span className="lexigo-help-control-text">
                            <strong>Retour au cours</strong>
                            <span>Revenir à la leçon</span>
                          </span>
                        </div>
                        <div className="lexigo-help-control">
                          <span className="lexigo-help-chip" aria-hidden>
                            <BarbellOutlined />
                          </span>
                          <span className="lexigo-help-control-text">
                            <strong>Retour aux exercices</strong>
                            <span>Liste des exercices du hub</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  }
                >
                  <Button
                    type="text"
                    size="small"
                    className="lexigo-conjugation-help-btn"
                    icon={<QuestionCircleOutlined />}
                    aria-label="Comment utiliser l’exercice"
                  />
                </Popover>
              </span>
            </Typography.Title>
          </div>
        </div>

        <div className="lexigo-geometry-lesson-body">
          <GrammaireWordClassTagExercise
            key={`${lesson.id}-${wordClassTagQuiz.id}-${exerciceParam ?? "default"}`}
            quiz={wordClassTagQuiz}
            onExit={() => setShowExercise(false)}
            onBackToExercises={backToExercises}
          />
        </div>
      </div>
    );
  }

  if (showExercise && analyzeQuiz) {
    return (
      <div className="lexigo-conjugation-ref lexigo-textes-lesson lexigo-textes-exercise">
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
                  to={{ pathname: "/", search: `?${hubParams.toString()}` }}
                >
                  {GRAMMAIRE_TOPIC.label}
                </Link>
              ),
            },
            {
              title: (
                <Typography.Link onClick={() => setShowExercise(false)}>
                  {lesson.title}
                </Typography.Link>
              ),
            },
            { title: "Exercice" },
          ]}
        />

        <div className="lexigo-math-catalog-header">
          <div className="lexigo-math-catalog-header-title-row">
            <Typography.Title
              level={2}
              className="lexigo-conjugation-hero-title"
              style={{ margin: 0 }}
            >
              {analyzeQuiz.title}
              <span className="lexigo-title-help-slot">
                <Popover
                  trigger="click"
                  placement="bottomLeft"
                  title="Comment utiliser l’exercice"
                  content={
                    <div
                      className="lexigo-conjugation-help lexigo-help"
                      style={{ maxWidth: 300 }}
                    >
                      <p>{analyzeQuiz.intro}</p>
                      <p>1. Lis la phrase découpée en groupes de mots.</p>
                      <p>
                        2. Glisse (ou clique puis clique) chaque étiquette sur
                        le bon segment.
                      </p>
                      <p>3. Valide, puis passe à la suivante jusqu’au score.</p>
                      <div
                        className="lexigo-help-controls"
                        style={{ marginTop: 12 }}
                      >
                        <div className="lexigo-help-control">
                          <span className="lexigo-help-chip" aria-hidden>
                            <span style={{ fontSize: 11, fontWeight: 600 }}>
                              S
                            </span>
                          </span>
                          <span className="lexigo-help-control-text">
                            <strong>Étiquettes</strong>
                            <span>Sujet, verbe, CVD, complément d’agent</span>
                          </span>
                        </div>
                        <div className="lexigo-help-control">
                          <span className="lexigo-help-chip" aria-hidden>
                            <span style={{ fontSize: 11, fontWeight: 600 }}>
                              ↓
                            </span>
                          </span>
                          <span className="lexigo-help-control-text">
                            <strong>Déposer</strong>
                            <span>Sur un groupe de mots de la phrase</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  }
                >
                  <Button
                    type="text"
                    size="small"
                    className="lexigo-conjugation-help-btn"
                    icon={<QuestionCircleOutlined />}
                    aria-label="Comment utiliser l’exercice"
                  />
                </Popover>
              </span>
            </Typography.Title>
          </div>
        </div>

        <div className="lexigo-geometry-lesson-body">
          <GrammaireAnalyzeExercise
            key={`${lesson.id}-${analyzeQuiz.id}-${exerciceParam ?? "default"}`}
            quiz={analyzeQuiz}
            onExit={() => setShowExercise(false)}
            onBackToExercises={backToExercises}
          />
        </div>
      </div>
    );
  }

  if (showExercise && quiz) {
    const total = quiz.items.length;
    const safeIndex = Math.min(
      Math.max(exerciseIndex, 0),
      Math.max(total - 1, 0),
    );
    const item = quiz.items[safeIndex];
    const picked = item ? answers[item.id] : undefined;
    const correctLabel = item
      ? (item.choices.find((c) => c.id === item.correctChoiceId)?.label ?? "")
      : "";
    const isLastItem = safeIndex >= total - 1;
    const progressLabel = item?.excerpt ? "Phrase" : "Question";

    return (
      <div className="lexigo-conjugation-ref lexigo-textes-lesson lexigo-textes-exercise">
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
                  to={{ pathname: "/", search: `?${hubParams.toString()}` }}
                >
                  {GRAMMAIRE_TOPIC.label}
                </Link>
              ),
            },
            {
              title: (
                <Typography.Link onClick={() => setShowExercise(false)}>
                  {lesson.title}
                </Typography.Link>
              ),
            },
            { title: "Exercice" },
          ]}
        />

        <div className="lexigo-math-catalog-header">
          <div className="lexigo-math-catalog-header-title-row">
            <Typography.Title
              level={2}
              className="lexigo-conjugation-hero-title"
              style={{ margin: 0 }}
            >
              {quiz.title}
              <span className="lexigo-title-help-slot">
                <Popover
                  trigger="click"
                  placement="bottomLeft"
                  title="Comment utiliser l’exercice"
                  content={
                    <div
                      className="lexigo-conjugation-help lexigo-help"
                      style={{ maxWidth: 280 }}
                    >
                      <p>{quiz.intro}</p>
                      <p>1. Lis la phrase ou la question.</p>
                      <p>2. Choisis la bonne réponse.</p>
                      <p>3. Valide, puis passe à la suivante jusqu’au score.</p>
                    </div>
                  }
                >
                  <Button
                    type="text"
                    size="small"
                    className="lexigo-conjugation-help-btn"
                    icon={<QuestionCircleOutlined />}
                    aria-label="Comment utiliser l’exercice"
                  />
                </Popover>
              </span>
            </Typography.Title>
          </div>
        </div>

        <div className="lexigo-geometry-lesson-body">
          {finished && quizResult && quizScoreFeedback ? (
            <section
              className="lexigo-geometry-lesson-section lexigo-textes-quiz lexigo-sort-match-score"
              aria-label="Résultat"
            >
              <div
                className={[
                  "lexigo-conjugation-practice-score-card",
                  `lexigo-conjugation-practice-score-card--${quizScoreFeedback.tone}`,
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
                    percent={quizPercent}
                    size={148}
                    strokeWidth={11}
                    strokeColor={practiceScoreRingColor(quizPercent)}
                    trailColor="#e6e9ef"
                    format={(p) => `${p ?? 0}%`}
                    aria-label={`Réussite : ${quizPercent} pour cent`}
                  />
                </div>
                <Typography.Paragraph className="lexigo-conjugation-practice-score-fraction">
                  <strong>{quizResult.score}</strong> / {quizResult.total}{" "}
                  correct
                  {quizResult.score > 1 ? "s" : ""}
                </Typography.Paragraph>
                <Typography.Title
                  level={4}
                  className="lexigo-conjugation-practice-score-title"
                >
                  {quizScoreFeedback.title}
                </Typography.Title>
                <Typography.Paragraph className="lexigo-conjugation-practice-score-body">
                  {quizScoreFeedback.body}
                </Typography.Paragraph>
                <div className="lexigo-geometry-quiz-actions lexigo-textes-quiz-actions lexigo-conjugation-practice-score-actions">
                  <Button
                    type="primary"
                    size="large"
                    onClick={() => {
                      setExerciseIndex(0);
                      setAnswers({});
                      setItemChecked(false);
                      setFinished(false);
                    }}
                  >
                    Recommencer
                  </Button>
                  <Button
                    size="large"
                    icon={<ReadOutlined />}
                    onClick={() => setShowExercise(false)}
                  >
                    Retour au cours
                  </Button>
                  <Button
                    size="large"
                    icon={<BarbellOutlined />}
                    onClick={backToExercises}
                  >
                    Retour aux exercices
                  </Button>
                </div>
              </div>
            </section>
          ) : item ? (
            <section
              className="lexigo-geometry-lesson-section lexigo-textes-quiz"
              aria-label={`${progressLabel} ${safeIndex + 1} sur ${total}`}
            >
              <div className="lexigo-textes-quiz-progress">
                <Typography.Text strong>
                  {progressLabel} {safeIndex + 1} / {total}
                </Typography.Text>
              </div>

              <ExerciseFeedbackToast
                visible={feedbackVisible}
                ok={feedbackOk}
                text={feedbackText}
                celebrate={feedbackCelebrate}
              />

              {item.excerpt ? (
                <div className="lexigo-textes-excerpt-block">
                  <div className="lexigo-textes-excerpt-copy">
                    <blockquote className="lexigo-textes-excerpt">
                      {emphasizeQuotedTargetInExcerpt(
                        item.excerpt,
                        item.prompt,
                        item.highlightInExcerpt,
                      )}
                    </blockquote>
                  </div>
                </div>
              ) : null}

              <Typography.Text strong className="lexigo-textes-quiz-prompt">
                {item.prompt}
              </Typography.Text>
              <QuizChoiceButtons
                className="lexigo-geometry-quiz-choices lexigo-textes-quiz-choices"
                value={picked}
                disabled={itemChecked}
                choices={shuffledQuizChoices(item)}
                colorByWordClass
                onChange={(choiceId) => {
                  setAnswers((prev) => ({
                    ...prev,
                    [item.id]: choiceId,
                  }));
                }}
              />

              <div className="lexigo-geometry-quiz-actions lexigo-textes-quiz-actions">
                {!itemChecked ? (
                  <Button
                    type="primary"
                    size="large"
                    icon={<LikeOutlined />}
                    disabled={!picked}
                    onClick={() => {
                      const ok = Boolean(
                        item && picked === item.correctChoiceId,
                      );
                      const text = ok
                        ? pickExerciseFeedback(true)
                        : `Incorrect — réponse : ${correctLabel}`;
                      setItemChecked(true);
                      showFeedback(
                        ok,
                        text,
                        isLastItem
                          ? { onHidden: () => setFinished(true) }
                          : undefined,
                      );
                    }}
                  >
                    Valider
                  </Button>
                ) : (
                  <Button
                    type="primary"
                    size="large"
                    onClick={() => {
                      hideFeedback();
                      if (isLastItem) {
                        setFinished(true);
                      } else {
                        setExerciseIndex(safeIndex + 1);
                        setItemChecked(false);
                      }
                    }}
                  >
                    {isLastItem ? (
                      <>
                        Voir le score <RightOutlined />
                      </>
                    ) : (
                      <>
                        {progressLabel} suivante <RightOutlined />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </section>
          ) : null}
        </div>

        <div className="lexigo-conjugation-practice-actions lexigo-geometry-lesson-actions">
          <Button
            size="large"
            icon={<ReadOutlined />}
            onClick={() => setShowExercise(false)}
          >
            Retour au cours
          </Button>
          <Button
            size="large"
            icon={<BarbellOutlined />}
            onClick={backToExercises}
          >
            Retour aux exercices
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="lexigo-textes-lesson-layout">
      <aside className="lexigo-textes-lesson-nav" aria-label="Étapes du cours">
        <Steps
          className="lexigo-geometry-lesson-steps lexigo-textes-lesson-steps"
          direction="vertical"
          size="small"
          current={currentStep}
          onChange={setStep}
          items={lesson.sections.map((s) => ({ title: s.title }))}
        />
      </aside>

      <div className="lexigo-conjugation-ref lexigo-textes-lesson">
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
                  to={{ pathname: "/", search: `?${hubParams.toString()}` }}
                >
                  {GRAMMAIRE_TOPIC.label}
                </Link>
              ),
            },
            { title: lesson.title },
          ]}
        />

        <div className="lexigo-math-catalog-header">
          <div className="lexigo-math-catalog-header-title-row">
            <Typography.Title
              level={2}
              className="lexigo-conjugation-hero-title"
              style={{ margin: 0 }}
            >
              {lesson.title}
              <span className="lexigo-title-help-slot">
                <Popover
                  trigger="click"
                  placement="bottomLeft"
                  title="Comment utiliser le cours"
                  content={
                    <div
                      className="lexigo-conjugation-help lexigo-help"
                      style={{ maxWidth: 300 }}
                    >
                      <p>1. Lis d’abord l’objectif (stepper à gauche).</p>
                      <p>2. Suis les étapes du cours une par une.</p>
                      <p>
                        3. En fin de cours, ouvre l’exercice (hors stepper).
                      </p>
                      <div
                        className="lexigo-help-controls"
                        style={{ marginTop: 12 }}
                      >
                        <div className="lexigo-help-control">
                          <span className="lexigo-help-chip" aria-hidden>
                            <SoundOutlined />
                          </span>
                          <span className="lexigo-help-control-text">
                            <strong>Écouter l’étape</strong>
                            <span>
                              Bouton audio en haut à droite de la section
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>
                  }
                >
                  <Button
                    type="text"
                    size="small"
                    className="lexigo-conjugation-help-btn"
                    icon={<QuestionCircleOutlined />}
                    aria-label="Comment utiliser le cours"
                  />
                </Popover>
              </span>
            </Typography.Title>
          </div>
          <Typography.Paragraph
            type="secondary"
            style={{ margin: "8px 0 0", fontSize: 15 }}
          >
            {lesson.summary}
          </Typography.Paragraph>
        </div>

        <div className="lexigo-geometry-lesson-body lexigo-textes-lesson-body">
          {section ? (
            <section
              className="lexigo-geometry-lesson-section"
              aria-label={`Étape ${currentStep + 1} — ${section.title}`}
            >
              <div className="lexigo-geometry-lesson-section-head">
                <Typography.Title
                  level={4}
                  className="lexigo-geometry-lesson-section-title"
                >
                  {section.title}
                </Typography.Title>
                <Button
                  type="text"
                  size="small"
                  className="lexigo-lesson-section-audio-btn"
                  icon={
                    sectionSpeaking ? (
                      <PauseCircleOutlined />
                    ) : (
                      <SoundOutlined />
                    )
                  }
                  aria-label={
                    sectionSpeaking
                      ? "Arrêter la lecture"
                      : "Écouter cette étape"
                  }
                  onClick={() => {
                    if (sectionSpeaking) stopSectionSpeech();
                    else void playSectionSpeech(section);
                  }}
                />
              </div>
              {section.body.map((p) => (
                <Typography.Paragraph
                  key={p.slice(0, 48)}
                  style={{ marginBottom: 10 }}
                >
                  {renderTextesEmphasis(p)}
                </Typography.Paragraph>
              ))}
              {section.quote ? (
                <blockquote className="lexigo-textes-excerpt">
                  {section.quote}
                </blockquote>
              ) : null}
              {section.table ? (
                <CourseLessonTableView table={section.table} />
              ) : null}
              {section.bullets && section.bullets.length > 0 ? (
                <ul className="lexigo-geometry-lesson-bullets">
                  {section.bullets.map((b) => (
                    <li key={b}>{renderTextesEmphasis(b)}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}
        </div>

        <div className="lexigo-conjugation-practice-actions lexigo-geometry-lesson-actions">
          {!isFirstStep ? (
            <Button
              size="large"
              icon={<LeftOutlined />}
              onClick={() => setStep(currentStep - 1)}
            >
              Étape précédente
            </Button>
          ) : prevLesson ? (
            <Link
              to={{
                pathname: "/",
                search: `?${grammaireCoursSearchParams(selection, { lecon: prevLesson.id }).toString()}`,
              }}
            >
              <Button size="large" icon={<LeftOutlined />}>
                {prevLesson.title}
              </Button>
            </Link>
          ) : (
            <Link to={{ pathname: "/", search: `?${hubParams.toString()}` }}>
              <Button size="large" icon={<LeftOutlined />}>
                {GRAMMAIRE_TOPIC.label}
              </Button>
            </Link>
          )}

          {!isLastStep ? (
            <Button
              type="primary"
              size="large"
              onClick={() => setStep(currentStep + 1)}
            >
              Étape suivante <RightOutlined />
            </Button>
          ) : hasQuiz ? (
            <Button type="primary" size="large" onClick={openExercise}>
              Faire l’exercice <RightOutlined />
            </Button>
          ) : nextLesson ? (
            <Link
              to={{
                pathname: "/",
                search: `?${grammaireCoursSearchParams(selection, { lecon: nextLesson.id }).toString()}`,
              }}
            >
              <Button type="primary" size="large">
                {nextLesson.title} <RightOutlined />
              </Button>
            </Link>
          ) : (
            <Link to={{ pathname: "/", search: `?${hubParams.toString()}` }}>
              <Button type="primary" size="large">
                Retour à {GRAMMAIRE_TOPIC.label}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
