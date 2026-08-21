import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Breadcrumb, Button, Popover, Steps, Typography } from "antd";
import {
  HomeOutlined,
  LeftOutlined,
  QuestionCircleOutlined,
  RightOutlined,
} from "@ant-design/icons";
import { GEOMETRY_TOPIC } from "../../gameCatalog";
import {
  FIGURES_PLANES_CHAPTER_ID,
  getGeometryChapter,
  getGeometryLesson,
} from "../../math/geometry/geometryCourse";
import { GeometryFigureView } from "../../math/geometry/draw/GeometryFigureView";
import { getGeometryFigure } from "../../math/geometry/figuresPlanesFigures";
import {
  getGeometryLessonQuiz,
  getGeometrySectionGate,
  type GeometryQuizQuestion,
} from "../../math/geometry/figuresPlanesQuiz";
import { QuizChoiceButtons } from "../../components/QuizChoiceButtons";
import {
  ExerciseFeedbackToast,
  pickExerciseFeedback,
  useExerciseFeedbackToast,
} from "../../components/ExerciseFeedbackToast";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import {
  geometrieCoursSearchParams,
  geometrieFiguresSearchParams,
  geometrieHubSearchParams,
} from "./geometryNav";

type AnswersMap = Record<string, string>;

function gradeQuiz(
  questions: readonly GeometryQuizQuestion[],
  answers: AnswersMap,
): { score: number; total: number } {
  let score = 0;
  for (const q of questions) {
    if (answers[q.id] === q.correctChoiceId) score += 1;
  }
  return { score, total: questions.length };
}

/** Highest step index the learner may open (inclusive). */
function maxAllowedStep(
  cleared: readonly boolean[],
  sectionCount: number,
  hasQuiz: boolean,
): number {
  let i = 0;
  while (i < sectionCount && cleared[i]) i += 1;
  if (i < sectionCount) return i;
  return hasQuiz ? sectionCount : Math.max(sectionCount - 1, 0);
}

export function GeometryLessonView() {
  const [searchParams] = useSearchParams();
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ??
    selection?.groupe.label;

  const chapterId =
    searchParams.get("chapitre")?.trim() || FIGURES_PLANES_CHAPTER_ID;
  const lessonId = searchParams.get("lecon")?.trim() ?? "";
  const chapter = getGeometryChapter(chapterId);
  const lesson = lessonId ? getGeometryLesson(chapterId, lessonId) : undefined;
  const quiz = lessonId ? getGeometryLessonQuiz(lessonId) : undefined;

  const [step, setStep] = useState(0);
  const [cleared, setCleared] = useState<boolean[]>([]);
  const [gateChoice, setGateChoice] = useState<string | undefined>();
  const [answers, setAnswers] = useState<AnswersMap>({});
  const [submitted, setSubmitted] = useState(false);
  const {
    feedbackVisible,
    feedbackOk,
    feedbackText,
    showFeedback,
    hideFeedback,
  } = useExerciseFeedbackToast();

  useEffect(() => {
    setStep(0);
    setCleared([]);
    setGateChoice(undefined);
    setAnswers({});
    setSubmitted(false);
    hideFeedback();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset on lesson only
  }, [lessonId, chapterId]);

  useEffect(() => {
    setGateChoice(undefined);
    hideFeedback();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- clear gate UI when changing step
  }, [step]);

  if (!selection || !chapter) return null;

  const hubParams = geometrieHubSearchParams(selection);
  const chapterParams = geometrieFiguresSearchParams(selection);

  if (!lesson) {
    return (
      <div className="lexigo-math-catalog lexigo-geometry-lesson">
        <Typography.Paragraph type="secondary">
          Leçon introuvable.{" "}
          <Link to={{ pathname: "/", search: `?${chapterParams.toString()}` }}>
            Retour au chapitre
          </Link>
        </Typography.Paragraph>
      </div>
    );
  }

  const lessonIndex = chapter.lessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = lessonIndex > 0 ? chapter.lessons[lessonIndex - 1] : null;
  const nextLesson =
    lessonIndex >= 0 && lessonIndex < chapter.lessons.length - 1
      ? chapter.lessons[lessonIndex + 1]
      : null;

  const sectionCount = lesson.sections.length;
  const hasQuiz = Boolean(quiz && quiz.questions.length > 0);
  const totalSteps = sectionCount + (hasQuiz ? 1 : 0);
  const quizStepIndex = hasQuiz ? sectionCount : -1;

  const clearedFlags =
    cleared.length === sectionCount
      ? cleared
      : Array.from({ length: sectionCount }, (_, i) => Boolean(cleared[i]));
  const allowed = maxAllowedStep(clearedFlags, sectionCount, hasQuiz);
  const currentStep = Math.min(
    Math.max(step, 0),
    Math.min(allowed, Math.max(totalSteps - 1, 0)),
  );
  const onQuizStep = hasQuiz && currentStep === quizStepIndex;
  const section = !onQuizStep ? lesson.sections[currentStep] : undefined;
  const figure =
    section?.figureId != null ? getGeometryFigure(section.figureId) : undefined;
  const gate =
    !onQuizStep && lessonId
      ? getGeometrySectionGate(lessonId, currentStep)
      : undefined;
  const sectionCleared = !onQuizStep && Boolean(clearedFlags[currentStep]);
  const canAdvanceFromSection = !gate || sectionCleared;

  const isFirstStep = currentStep <= 0;
  const isLastStep = currentStep >= totalSteps - 1;

  const goToStep = (next: number) => {
    if (next < 0 || next > allowed) return;
    setStep(next);
  };

  const markSectionCleared = (index: number) => {
    setCleared((prev) => {
      const next = Array.from({ length: sectionCount }, (_, i) =>
        Boolean(prev[i]),
      );
      next[index] = true;
      return next;
    });
  };

  const checkGate = () => {
    if (!gate || gateChoice == null) return;
    const ok = gateChoice === gate.correctChoiceId;
    if (ok) {
      markSectionCleared(currentStep);
      showFeedback(true, pickExerciseFeedback(true));
    } else {
      showFeedback(false, pickExerciseFeedback(false));
    }
  };

  const stepItems = [
    ...lesson.sections.map((s, i) => ({
      title: s.title,
      disabled: i > allowed,
      status: (clearedFlags[i]
        ? "finish"
        : i === currentStep
          ? "process"
          : "wait") as "finish" | "process" | "wait",
    })),
    ...(hasQuiz
      ? [
          {
            title: "QCM",
            disabled: quizStepIndex > allowed,
            status: (onQuizStep
              ? "process"
              : allowed >= quizStepIndex
                ? "wait"
                : "wait") as "finish" | "process" | "wait",
          },
        ]
      : []),
  ];

  const quizResult =
    submitted && quiz ? gradeQuiz(quiz.questions, answers) : null;
  const allAnswered =
    quiz != null && quiz.questions.every((q) => Boolean(answers[q.id]));

  return (
    <div className="lexigo-conjugation-ref lexigo-geometry-lesson">
      <Breadcrumb
        className="lexigo-math-catalog-breadcrumb lexigo-conjugation-breadcrumb"
        items={[
          { title: <HomeOutlined /> },
          { title: selection.classe.label },
          { title: groupeLabel },
          { title: selection.matiere.label },
          {
            title: (
              <Link to={{ pathname: "/", search: `?${hubParams.toString()}` }}>
                {GEOMETRY_TOPIC.label}
              </Link>
            ),
          },
          {
            title: (
              <Link
                to={{ pathname: "/", search: `?${chapterParams.toString()}` }}
              >
                {chapter.label}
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
                    style={{ maxWidth: 280 }}
                  >
                    <p>
                      1. Lis l’étape, puis réponds à la question pour débloquer
                      la suivante.
                    </p>
                    <p>2. Observe la figure — elle illustre la notion.</p>
                    <p>
                      3. Termine par le QCM final, puis passe à la leçon
                      suivante.
                    </p>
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

      <div className="lexigo-geometry-lesson-body">
        <ExerciseFeedbackToast
          visible={feedbackVisible}
          ok={feedbackOk}
          text={feedbackText}
        />
        <Steps
          className="lexigo-geometry-lesson-steps"
          size="small"
          current={currentStep}
          onChange={goToStep}
          items={stepItems}
        />

        {section ? (
          <section
            className="lexigo-geometry-lesson-section"
            aria-label={`Étape ${currentStep + 1} — ${section.title}`}
          >
            <Typography.Title
              level={4}
              className="lexigo-geometry-lesson-section-title"
            >
              {section.title}
            </Typography.Title>
            {section.body.map((p) => (
              <Typography.Paragraph
                key={p.slice(0, 48)}
                style={{ marginBottom: 10 }}
              >
                {p}
              </Typography.Paragraph>
            ))}
            {section.bullets && section.bullets.length > 0 ? (
              <ul className="lexigo-geometry-lesson-bullets">
                {section.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            ) : null}
            {figure ? <GeometryFigureView scene={figure} /> : null}

            {gate ? (
              <div className="lexigo-geometry-gate">
                <Typography.Text strong className="lexigo-geometry-gate-title">
                  Question — pour passer à la suite
                </Typography.Text>
                <Typography.Paragraph style={{ marginBottom: 10 }}>
                  {gate.prompt}
                </Typography.Paragraph>
                {sectionCleared ? (
                  <Typography.Text type="secondary">
                    Étape validée — tu peux continuer.
                  </Typography.Text>
                ) : (
                  <>
                    <QuizChoiceButtons
                      className="lexigo-geometry-quiz-choices"
                      value={gateChoice}
                      choices={gate.choices}
                      onChange={(choiceId) => {
                        setGateChoice(choiceId);
                      }}
                    />
                    <div className="lexigo-geometry-gate-actions">
                      <Button
                        type="primary"
                        disabled={gateChoice == null}
                        onClick={checkGate}
                      >
                        Valider
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ) : null}
          </section>
        ) : null}

        {onQuizStep && quiz ? (
          <section
            className="lexigo-geometry-lesson-section lexigo-geometry-quiz"
            aria-label="QCM"
          >
            <Typography.Title
              level={4}
              className="lexigo-geometry-lesson-section-title"
            >
              QCM — vérifie ce que tu as retenu
            </Typography.Title>
            <Typography.Paragraph type="secondary" style={{ marginTop: 0 }}>
              Définitions et formes à identifier. Choisis une réponse par
              question.
            </Typography.Paragraph>

            <div className="lexigo-geometry-quiz-list">
              {quiz.questions.map((q, qi) => {
                const fig = q.figureId
                  ? getGeometryFigure(q.figureId)
                  : undefined;
                const picked = answers[q.id];
                return (
                  <div key={q.id} className="lexigo-geometry-quiz-item">
                    <div className="lexigo-geometry-quiz-item-head">
                      <Typography.Text strong>
                        {qi + 1}. {q.prompt}
                      </Typography.Text>
                      <Typography.Text
                        type="secondary"
                        className="lexigo-geometry-quiz-kind"
                      >
                        {q.kind === "identify" ? "Forme" : "Définition"}
                      </Typography.Text>
                    </div>
                    {fig ? <GeometryFigureView scene={fig} /> : null}
                    <QuizChoiceButtons
                      className="lexigo-geometry-quiz-choices"
                      value={picked}
                      disabled={submitted}
                      choices={q.choices}
                      onChange={(choiceId) => {
                        setAnswers((prev) => ({ ...prev, [q.id]: choiceId }));
                      }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="lexigo-geometry-quiz-actions">
              {!submitted ? (
                <Button
                  type="primary"
                  size="large"
                  disabled={!allAnswered}
                  onClick={() => {
                    const result = gradeQuiz(quiz.questions, answers);
                    const ok = result.score === result.total;
                    const text = ok
                      ? pickExerciseFeedback(true)
                      : `Score : ${result.score} / ${result.total}`;
                    setSubmitted(true);
                    showFeedback(ok, text);
                  }}
                >
                  Valider le QCM
                </Button>
              ) : (
                <>
                  {quizResult ? (
                    <Typography.Text
                      strong
                      className="lexigo-geometry-quiz-score"
                    >
                      Score : {quizResult.score} / {quizResult.total}
                    </Typography.Text>
                  ) : null}
                  <Button
                    size="large"
                    onClick={() => {
                      hideFeedback();
                      setAnswers({});
                      setSubmitted(false);
                    }}
                  >
                    Recommencer
                  </Button>
                </>
              )}
            </div>
          </section>
        ) : null}
      </div>

      <div className="lexigo-conjugation-practice-actions lexigo-geometry-lesson-actions">
        {!isFirstStep ? (
          <Button
            size="large"
            icon={<LeftOutlined />}
            onClick={() => goToStep(currentStep - 1)}
          >
            Étape précédente
          </Button>
        ) : prevLesson ? (
          <Link
            to={{
              pathname: "/",
              search: `?${geometrieCoursSearchParams(selection, {
                chapitre: chapter.id,
                lecon: prevLesson.id,
              }).toString()}`,
            }}
          >
            <Button size="large" icon={<LeftOutlined />}>
              {prevLesson.title}
            </Button>
          </Link>
        ) : (
          <Link to={{ pathname: "/", search: `?${chapterParams.toString()}` }}>
            <Button size="large" icon={<LeftOutlined />}>
              Chapitre
            </Button>
          </Link>
        )}

        {!isLastStep ? (
          <Button
            type="primary"
            size="large"
            disabled={!onQuizStep && !canAdvanceFromSection}
            onClick={() => goToStep(currentStep + 1)}
          >
            Étape suivante <RightOutlined />
          </Button>
        ) : nextLesson ? (
          <Link
            to={{
              pathname: "/",
              search: `?${geometrieCoursSearchParams(selection, {
                chapitre: chapter.id,
                lecon: nextLesson.id,
              }).toString()}`,
            }}
          >
            <Button type="primary" size="large">
              {nextLesson.title} <RightOutlined />
            </Button>
          </Link>
        ) : (
          <Link to={{ pathname: "/", search: `?${chapterParams.toString()}` }}>
            <Button type="primary" size="large">
              Retour au chapitre
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
