import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Breadcrumb, Button, Modal, Popover, Steps, Typography } from "antd";
import {
  ExpandOutlined,
  HomeOutlined,
  LeftOutlined,
  QuestionCircleOutlined,
  RightOutlined,
} from "@ant-design/icons";
import { TEXTES_TOPIC } from "../../gameCatalog";
import {
  getTextesLesson,
  listTextesLessons,
} from "../../francais/textes/textesCourse";
import { renderTextesEmphasis } from "../../francais/textes/renderTextesEmphasis";
import {
  getTextesRecognitionQuiz,
  gradeTextesRecognition,
  shuffledQuizChoices,
} from "../../francais/textes/genresRecognitionQuiz";
import { GenreIllustration } from "../../francais/textes/GenreIllustration";
import { CourseLessonTableView } from "../../francais/CourseLessonTableView";
import { QuizChoiceButtons } from "../../components/QuizChoiceButtons";
import {
  ExerciseFeedbackToast,
  pickExerciseFeedback,
  useExerciseFeedbackToast,
} from "../../components/ExerciseFeedbackToast";
import { appAssetUrl } from "../../appBaseUrl";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import { textesCoursSearchParams, textesHubSearchParams } from "./textesNav";

/** Cours Textes — leçon par étapes ; exercice hors stepper. */
export function TextesLessonView() {
  const [searchParams] = useSearchParams();
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ??
    selection?.groupe.label;

  const lessonId = searchParams.get("lecon")?.trim() ?? "";
  const exerciceFromUrl = searchParams.get("exercice") === "1";
  const lesson = lessonId ? getTextesLesson(lessonId) : undefined;
  const quiz = lessonId ? getTextesRecognitionQuiz(lessonId) : undefined;
  const [step, setStep] = useState(0);
  const [showExercise, setShowExercise] = useState(false);
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [itemChecked, setItemChecked] = useState(false);
  const [finished, setFinished] = useState(false);
  const [schemaOpen, setSchemaOpen] = useState(false);
  const {
    feedbackVisible,
    feedbackOk,
    feedbackText,
    feedbackCelebrate,
    showFeedback,
    hideFeedback,
  } = useExerciseFeedbackToast({ celebrateOnOk: true });

  useEffect(() => {
    setStep(0);
    setShowExercise(exerciceFromUrl);
    setExerciseIndex(0);
    setAnswers({});
    setItemChecked(false);
    setFinished(false);
    setSchemaOpen(false);
  }, [lessonId, exerciceFromUrl]);

  if (!selection) return null;

  const hubParams = textesHubSearchParams(selection);
  const classeKey = selection.classe.key;

  if (!lesson) {
    return (
      <div className="lexigo-math-catalog lexigo-textes-lesson">
        <Typography.Paragraph type="secondary">
          Leçon introuvable.{" "}
          <Link to={{ pathname: "/", search: `?${hubParams.toString()}` }}>
            Retour à {TEXTES_TOPIC.label}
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
            Retour à {TEXTES_TOPIC.label}
          </Link>
        </Typography.Paragraph>
      </div>
    );
  }

  const lessons = listTextesLessons(classeKey);
  const lessonIndex = lessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = lessonIndex > 0 ? lessons[lessonIndex - 1] : null;
  const nextLesson =
    lessonIndex >= 0 && lessonIndex < lessons.length - 1
      ? lessons[lessonIndex + 1]
      : null;

  const sectionCount = lesson.sections.length;
  const hasQuiz = Boolean(quiz && quiz.items.length > 0);
  const currentStep = Math.min(
    Math.max(step, 0),
    Math.max(sectionCount - 1, 0),
  );
  const section = lesson.sections[currentStep];
  const isFirstStep = currentStep <= 0;
  const isLastStep = currentStep >= sectionCount - 1;

  const quizResult =
    finished && quiz ? gradeTextesRecognition(quiz.items, answers) : null;

  const openExercise = () => {
    hideFeedback();
    setShowExercise(true);
    setExerciseIndex(0);
    setAnswers({});
    setItemChecked(false);
    setFinished(false);
  };

  const closeExercise = () => {
    hideFeedback();
    setShowExercise(false);
  };

  const resetExercise = () => {
    hideFeedback();
    setExerciseIndex(0);
    setAnswers({});
    setItemChecked(false);
    setFinished(false);
  };

  /* —— Exercice hors stepper : 1 question à la fois —— */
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
    const progressLabel = item?.excerpt ? "Texte" : "Question";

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
                  {TEXTES_TOPIC.label}
                </Link>
              ),
            },
            {
              title: (
                <Typography.Link onClick={closeExercise}>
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
                      <p>1. Lis la question (et l’extrait s’il y en a un).</p>
                      <p>2. Choisis la bonne réponse.</p>
                      <p>
                        3. Valide, puis passe à la question suivante jusqu’au
                        score.
                      </p>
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
          {finished && quizResult ? (
            <section
              className="lexigo-geometry-lesson-section lexigo-textes-quiz"
              aria-label="Résultat"
            >
              <Typography.Title
                level={4}
                className="lexigo-geometry-lesson-section-title"
              >
                Résultat
              </Typography.Title>
              <Typography.Paragraph style={{ marginBottom: 16, fontSize: 18 }}>
                <Typography.Text strong>
                  Score : {quizResult.score} / {quizResult.total}
                </Typography.Text>
              </Typography.Paragraph>
              <div className="lexigo-geometry-quiz-actions lexigo-textes-quiz-actions">
                <Button size="large" onClick={resetExercise}>
                  Recommencer
                </Button>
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

              {item.excerpt || item.illustrationGenreId ? (
                <div className="lexigo-textes-excerpt-block">
                  {item.illustrationGenreId ? (
                    <GenreIllustration
                      className="lexigo-textes-excerpt-illu"
                      genreId={item.illustrationGenreId}
                      alt={item.illustrationAlt ?? "Illustration"}
                    />
                  ) : null}
                  {item.excerpt ? (
                    <div className="lexigo-textes-excerpt-copy">
                      <blockquote className="lexigo-textes-excerpt">
                        {item.excerpt.split("\n").map((line, li) => (
                          <span key={`${item.id}-${li}`}>
                            {li > 0 ? <br /> : null}
                            {line}
                          </span>
                        ))}
                      </blockquote>
                      {item.source ? (
                        <Typography.Text
                          type="secondary"
                          className="lexigo-textes-excerpt-source"
                        >
                          {item.source}
                        </Typography.Text>
                      ) : null}
                    </div>
                  ) : null}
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
                        {progressLabel} suivant <RightOutlined />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </section>
          ) : null}
        </div>

        <div className="lexigo-conjugation-practice-actions lexigo-geometry-lesson-actions">
          <Button size="large" icon={<LeftOutlined />} onClick={closeExercise}>
            Retour au cours
          </Button>
          {nextLesson ? (
            <Link
              to={{
                pathname: "/",
                search: `?${textesCoursSearchParams(selection, { lecon: nextLesson.id }).toString()}`,
              }}
            >
              <Button type="primary" size="large">
                {nextLesson.title} <RightOutlined />
              </Button>
            </Link>
          ) : (
            <Link to={{ pathname: "/", search: `?${hubParams.toString()}` }}>
              <Button type="primary" size="large">
                Retour à {TEXTES_TOPIC.label}
              </Button>
            </Link>
          )}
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
                  {TEXTES_TOPIC.label}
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
                      <p>1. Lis d’abord l’objectif (stepper à droite).</p>
                      <p>2. Suis les étapes du cours une par une.</p>
                      <p>
                        3. En fin de cours, ouvre l’exercice (hors stepper).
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

        <div className="lexigo-geometry-lesson-body lexigo-textes-lesson-body">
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
              <div
                className={
                  section.illustrationGenreId
                    ? "lexigo-textes-excerpt-block lexigo-textes-course-illu-block"
                    : undefined
                }
              >
                {section.illustrationGenreId ? (
                  <GenreIllustration
                    className="lexigo-textes-excerpt-illu"
                    genreId={section.illustrationGenreId}
                    alt={section.illustrationAlt ?? section.title}
                  />
                ) : null}
                <div
                  className={
                    section.illustrationGenreId
                      ? "lexigo-textes-excerpt-copy"
                      : undefined
                  }
                >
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
                  {section.bullets && section.bullets.length > 0 ? (
                    <ul className="lexigo-geometry-lesson-bullets">
                      {section.bullets.map((b) => (
                        <li key={b}>{renderTextesEmphasis(b)}</li>
                      ))}
                    </ul>
                  ) : null}
                  {section.schemaImage ? (
                    <>
                      <figure className="lexigo-textes-schema">
                        <img
                          src={appAssetUrl(section.schemaImage)}
                          alt={section.schemaAlt ?? section.title}
                        />
                        <Button
                          type="default"
                          size="small"
                          className="lexigo-textes-schema-zoom"
                          icon={<ExpandOutlined />}
                          aria-label="Agrandir le schéma"
                          onClick={() => setSchemaOpen(true)}
                        />
                      </figure>
                      <Modal
                        open={schemaOpen}
                        onCancel={() => setSchemaOpen(false)}
                        footer={null}
                        centered
                        width="min(960px, 96vw)"
                        title="Schéma"
                        destroyOnClose
                        className="lexigo-textes-schema-modal"
                      >
                        <img
                          className="lexigo-textes-schema-modal-img"
                          src={appAssetUrl(section.schemaImage)}
                          alt={section.schemaAlt ?? section.title}
                        />
                      </Modal>
                    </>
                  ) : null}
                </div>
              </div>
              {section.table ? (
                <CourseLessonTableView table={section.table} />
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
                search: `?${textesCoursSearchParams(selection, { lecon: prevLesson.id }).toString()}`,
              }}
            >
              <Button size="large" icon={<LeftOutlined />}>
                {prevLesson.title}
              </Button>
            </Link>
          ) : (
            <Link to={{ pathname: "/", search: `?${hubParams.toString()}` }}>
              <Button size="large" icon={<LeftOutlined />}>
                {TEXTES_TOPIC.label}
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
                search: `?${textesCoursSearchParams(selection, { lecon: nextLesson.id }).toString()}`,
              }}
            >
              <Button type="primary" size="large">
                {nextLesson.title} <RightOutlined />
              </Button>
            </Link>
          ) : (
            <Link to={{ pathname: "/", search: `?${hubParams.toString()}` }}>
              <Button type="primary" size="large">
                Retour à {TEXTES_TOPIC.label}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
