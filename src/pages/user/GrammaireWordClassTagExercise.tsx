import { useMemo, useRef, useState, type DragEvent } from "react";
import { Button, Progress, Typography } from "antd";
import { LikeOutlined, ReadOutlined, RightOutlined } from "@ant-design/icons";
import { BarbellOutlined } from "../../components/BarbellOutlined";
import {
  ExerciseFeedbackToast,
  pickExerciseFeedback,
  useExerciseFeedbackToast,
} from "../../components/ExerciseFeedbackToast";
import {
  gradeWordClassTagPlacementScore,
  gradeWordClassTagScreen,
  labelsForWordClassTagQuiz,
  tagLabelColor,
  type WordClassTagPlacement,
  type WordClassTagQuiz,
} from "../../francais/grammaire/wordClassTagExercise";
import { wordClassCssModifier, type WordClassId } from "../../francais/grammaire/wordClassColors";
import {
  getPracticeScoreFeedback,
  practiceScoreRingColor,
} from "../../conjugation/practiceScoreFeedback";

type Props = {
  quiz: WordClassTagQuiz;
  onExit: () => void;
  onBackToExercises: () => void;
};

const LABEL_MIME = "application/x-lexigo-word-class-label";

function isWordClassId(id: string): id is WordClassId {
  return (
    id === "nom" ||
    id === "determinant" ||
    id === "verbe" ||
    id === "pronom" ||
    id === "adjectif" ||
    id === "adverbe" ||
    id === "conj-coord" ||
    id === "conj-subord" ||
    id === "preposition" ||
    id === "interjection"
  );
}

/** Étiqueter les mots / groupes entourés d’un paragraphe. */
export function GrammaireWordClassTagExercise(props: Props) {
  const { quiz, onExit, onBackToExercises } = props;
  const [index, setIndex] = useState(0);
  const [placements, setPlacements] = useState<Record<string, WordClassTagPlacement>>({});
  const [checked, setChecked] = useState(false);
  const [finished, setFinished] = useState(false);
  const [dragLabel, setDragLabel] = useState<string | null>(null);
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const dragLabelRef = useRef<string | null>(null);
  const {
    feedbackVisible,
    feedbackOk,
    feedbackText,
    feedbackCelebrate,
    showFeedback,
    hideFeedback,
  } = useExerciseFeedbackToast({ celebrateOnOk: true });

  const total = quiz.screens.length;
  const safeIndex = Math.min(Math.max(index, 0), Math.max(total - 1, 0));
  const screen = quiz.screens[safeIndex];
  const placement = screen ? (placements[screen.id] ?? {}) : {};
  const result = finished
    ? gradeWordClassTagPlacementScore(quiz.screens, placements)
    : null;
  const scoreFeedback = useMemo(() => {
    if (!result) return null;
    return getPracticeScoreFeedback(result.score, result.total, result.percent + result.score);
  }, [result]);
  const screenOk =
    checked && screen ? gradeWordClassTagScreen(screen, placement) : null;

  const assignLabel = (segmentId: string, label: string) => {
    if (!screen || checked) return;
    const seg = screen.segments.find((s) => s.id === segmentId);
    if (!seg || seg.correctClass == null) return;
    setPlacements((prev) => {
      const current = { ...(prev[screen.id] ?? {}) };
      current[segmentId] = label;
      return { ...prev, [screen.id]: current };
    });
    setSelectedLabel(null);
  };

  const clearSegment = (segmentId: string) => {
    if (!screen || checked) return;
    setPlacements((prev) => {
      const current = { ...(prev[screen.id] ?? {}) };
      delete current[segmentId];
      return { ...prev, [screen.id]: current };
    });
  };

  const labelableCount = screen
    ? screen.segments.filter((s) => s.correctClass != null).length
    : 0;
  const placedCount = Object.keys(placement).length;
  const canValidate = placedCount >= labelableCount;

  const validateScreen = () => {
    if (!screen) return;
    const ok = gradeWordClassTagScreen(screen, placements[screen.id] ?? {});
    const text = pickExerciseFeedback(ok);
    const isLast = safeIndex >= total - 1;
    setChecked(true);
    showFeedback(ok, text, isLast ? { onHidden: () => setFinished(true) } : undefined);
  };

  const bankLabels = labelsForWordClassTagQuiz(quiz);

  const readDraggedLabel = (e: DragEvent): string | null => {
    const raw =
      e.dataTransfer.getData(LABEL_MIME) ||
      e.dataTransfer.getData("text/plain") ||
      dragLabelRef.current ||
      "";
    return bankLabels.some((l) => l.id === raw) ? raw : null;
  };

  if (finished && result && scoreFeedback) {
    return (
      <div className="lexigo-word-class-tag">
        <section
          className="lexigo-geometry-lesson-section lexigo-textes-quiz lexigo-sort-match-score"
          aria-label="Résultat"
        >
          <div
            className={[
              "lexigo-conjugation-practice-score-card",
              `lexigo-conjugation-practice-score-card--${scoreFeedback.tone}`,
            ].join(" ")}
          >
            <Typography.Title level={3} className="lexigo-conjugation-practice-score-heading">
              Résultat
            </Typography.Title>
            <div className="lexigo-conjugation-practice-score-donut">
              <Progress
                type="circle"
                percent={result.percent}
                size={148}
                strokeWidth={11}
                strokeColor={practiceScoreRingColor(result.percent)}
                trailColor="#e6e9ef"
                format={(p) => `${p ?? 0}%`}
                aria-label={`Réussite : ${result.percent} pour cent`}
              />
            </div>
            <Typography.Paragraph className="lexigo-conjugation-practice-score-fraction">
              <strong>{result.score}</strong> / {result.total} correct
              {result.score > 1 ? "s" : ""}
            </Typography.Paragraph>
            <Typography.Title level={4} className="lexigo-conjugation-practice-score-title">
              {scoreFeedback.title}
            </Typography.Title>
            <Typography.Paragraph className="lexigo-conjugation-practice-score-body">
              {scoreFeedback.body}
            </Typography.Paragraph>
            <div className="lexigo-geometry-quiz-actions lexigo-textes-quiz-actions lexigo-conjugation-practice-score-actions">
              <Button
                type="primary"
                size="large"
                onClick={() => {
                  hideFeedback();
                  setIndex(0);
                  setPlacements({});
                  setChecked(false);
                  setFinished(false);
                  setSelectedLabel(null);
                }}
              >
                Recommencer
              </Button>
              <Button size="large" icon={<ReadOutlined />} onClick={onExit}>
                Retour au cours
              </Button>
              <Button size="large" icon={<BarbellOutlined />} onClick={onBackToExercises}>
                Retour aux exercices
              </Button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (!screen) return null;

  return (
    <div className="lexigo-word-class-tag">
      <ExerciseFeedbackToast
        visible={feedbackVisible}
        ok={feedbackOk}
        text={feedbackText}
        celebrate={feedbackCelebrate}
      />

      <Typography.Text strong className="lexigo-textes-quiz-prompt">
        {screen.prompt}
      </Typography.Text>

      <div className="lexigo-word-class-tag-bank" aria-label="Étiquettes">
        {bankLabels.map((lab) => {
          const color = tagLabelColor(quiz, lab.id);
          return (
            <button
              key={lab.id}
              type="button"
              className={[
                "lexigo-word-class-tag-chip",
                isWordClassId(lab.id) ? wordClassCssModifier(lab.id) : "",
                selectedLabel === lab.id ? "lexigo-word-class-tag-chip--selected" : "",
                dragLabel === lab.id ? "lexigo-word-class-tag-chip--dragging" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              style={{ background: color.bg, borderColor: color.border }}
              draggable={!checked}
              disabled={checked}
              onClick={() => {
                if (checked) return;
                setSelectedLabel((prev) => (prev === lab.id ? null : lab.id));
              }}
              onDragStart={(e) => {
                if (checked) {
                  e.preventDefault();
                  return;
                }
                e.dataTransfer.setData(LABEL_MIME, lab.id);
                e.dataTransfer.setData("text/plain", lab.id);
                e.dataTransfer.effectAllowed = "copyMove";
                dragLabelRef.current = lab.id;
                setDragLabel(lab.id);
                setSelectedLabel(null);
              }}
              onDragEnd={() => {
                setDragLabel(null);
                // Safari / Chromium : dragend peut précéder la lecture de getData au drop
                window.setTimeout(() => {
                  dragLabelRef.current = null;
                }, 0);
              }}
            >
              {lab.label}
            </button>
          );
        })}
      </div>

      <div className="lexigo-word-class-tag-paragraph" aria-label="Paragraphe">
        {screen.segments.map((seg) => {
          const assigned = placement[seg.id];
          const labelable = seg.correctClass != null;
          const isDropTarget = dragLabel != null && labelable && !checked;
          const showFeedback = checked && labelable;
          const segOk = showFeedback && assigned === seg.correctClass;
          const segKo = showFeedback && assigned !== seg.correctClass;

          if (!labelable) {
            return (
              <span key={seg.id} className="lexigo-word-class-tag-plain">
                {seg.text}
              </span>
            );
          }

          const assignedColor = assigned ? tagLabelColor(quiz, assigned) : null;

          return (
            <button
              key={seg.id}
              type="button"
              className={[
                "lexigo-word-class-tag-target",
                assigned ? "lexigo-word-class-tag-target--filled" : "",
                assigned && isWordClassId(assigned) ? wordClassCssModifier(assigned) : "",
                isDropTarget ? "lexigo-word-class-tag-target--drop" : "",
                !checked ? "lexigo-word-class-tag-target--clickable" : "",
                segOk ? "lexigo-word-class-tag-target--ok" : "",
                segKo ? "lexigo-word-class-tag-target--ko" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              style={
                assignedColor
                  ? { background: assignedColor.bg, borderColor: assignedColor.border }
                  : undefined
              }
              disabled={checked}
              onClick={() => {
                if (checked) return;
                if (selectedLabel) {
                  assignLabel(seg.id, selectedLabel);
                  return;
                }
                if (assigned) clearSegment(seg.id);
              }}
              onDragOver={(e) => {
                if (!labelable || checked) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = "copy";
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (checked) return;
                const id = readDraggedLabel(e);
                if (id) assignLabel(seg.id, id);
                dragLabelRef.current = null;
                setDragLabel(null);
              }}
            >
              <span className="lexigo-word-class-tag-word">{seg.text}</span>
              {assigned ? (
                <span className="lexigo-word-class-tag-tag">
                  {tagLabelColor(quiz, assigned).label}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="lexigo-geometry-quiz-actions lexigo-textes-quiz-actions">
        {checked ? (
          <>
            {screenOk === false ? (
              <Button
                size="large"
                onClick={() => {
                  hideFeedback();
                  setChecked(false);
                  setSelectedLabel(null);
                }}
              >
                Modifier
              </Button>
            ) : null}
            <Button
              type="primary"
              size="large"
              onClick={() => {
                hideFeedback();
                if (safeIndex >= total - 1) setFinished(true);
                else {
                  setIndex((i) => i + 1);
                  setChecked(false);
                  setSelectedLabel(null);
                }
              }}
            >
              {safeIndex >= total - 1 ? (
                <>
                  Voir le score <RightOutlined />
                </>
              ) : (
                <>
                  Suivant <RightOutlined />
                </>
              )}
            </Button>
          </>
        ) : (
          <Button
            type="primary"
            size="large"
            icon={<LikeOutlined />}
            disabled={!canValidate}
            onClick={validateScreen}
          >
            Valider
          </Button>
        )}
        <Button size="large" icon={<ReadOutlined />} onClick={onExit}>
          Retour au cours
        </Button>
        <Button size="large" icon={<BarbellOutlined />} onClick={onBackToExercises}>
          Retour aux exercices
        </Button>
      </div>
    </div>
  );
}
