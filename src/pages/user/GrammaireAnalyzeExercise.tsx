import { useMemo, useRef, useState } from "react";
import { Button, Progress, Typography } from "antd";
import { LikeOutlined, ReadOutlined, RightOutlined } from "@ant-design/icons";
import { BarbellOutlined } from "../../components/BarbellOutlined";
import {
  ExerciseFeedbackToast,
  pickExerciseFeedback,
  useExerciseFeedbackToast,
} from "../../components/ExerciseFeedbackToast";
import {
  gradeAnalyzeItem,
  gradeAnalyzeQuiz,
  PHRASE_LABELS,
  phraseLabelById,
  type AnalyzePlacement,
  type AnalyzeQuiz,
  type PhraseLabelId,
} from "../../francais/grammaire/activePassiveAnalyze";
import {
  getPracticeScoreFeedback,
  practiceScoreRingColor,
} from "../../conjugation/practiceScoreFeedback";

type Props = {
  quiz: AnalyzeQuiz;
  onExit: () => void;
  onBackToExercises: () => void;
};

const LABEL_MIME = "application/x-lexigo-phrase-label";

/** Exercice glisser-déposer : étiquettes sur segments de phrase. */
export function GrammaireAnalyzeExercise(props: Props) {
  const { quiz, onExit, onBackToExercises } = props;
  const [index, setIndex] = useState(0);
  const [placements, setPlacements] = useState<Record<string, AnalyzePlacement>>({});
  const [checked, setChecked] = useState(false);
  const [finished, setFinished] = useState(false);
  const [dragLabel, setDragLabel] = useState<PhraseLabelId | null>(null);
  const [selectedLabel, setSelectedLabel] = useState<PhraseLabelId | null>(null);
  const dragLabelRef = useRef<PhraseLabelId | null>(null);
  const {
    feedbackVisible,
    feedbackOk,
    feedbackText,
    feedbackCelebrate,
    showFeedback,
    hideFeedback,
  } = useExerciseFeedbackToast({ celebrateOnOk: true });

  const total = quiz.items.length;
  const safeIndex = Math.min(Math.max(index, 0), Math.max(total - 1, 0));
  const item = quiz.items[safeIndex];
  const placement = item ? (placements[item.id] ?? {}) : {};
  const result = finished ? gradeAnalyzeQuiz(quiz.items, placements) : null;
  const percent =
    result && result.total > 0 ? Math.round((100 * result.score) / result.total) : 0;
  const scoreFeedback = useMemo(() => {
    if (!result) return null;
    return getPracticeScoreFeedback(result.score, result.total, percent + result.score);
  }, [result, percent]);

  const usedLabels = useMemo(() => new Set(Object.values(placement)), [placement]);

  const assignLabel = (segmentId: string, label: PhraseLabelId) => {
    if (!item || checked) return;
    const seg = item.segments.find((s) => s.id === segmentId);
    if (!seg || seg.correctLabel == null) return;
    setPlacements((prev) => {
      const current = { ...(prev[item.id] ?? {}) };
      for (const [sid, lid] of Object.entries(current)) {
        if (lid === label) delete current[sid];
      }
      current[segmentId] = label;
      return { ...prev, [item.id]: current };
    });
    setSelectedLabel(null);
  };

  const clearSegment = (segmentId: string) => {
    if (!item || checked) return;
    setPlacements((prev) => {
      const current = { ...(prev[item.id] ?? {}) };
      delete current[segmentId];
      return { ...prev, [item.id]: current };
    });
  };

  const labelableCount = item
    ? item.segments.filter((s) => s.correctLabel != null).length
    : 0;
  const placedCount = Object.keys(placement).length;
  const canValidate = placedCount >= labelableCount;

  if (finished && result && scoreFeedback) {
    return (
      <div className="lexigo-grammaire-analyze">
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
                percent={percent}
                size={148}
                strokeWidth={11}
                strokeColor={practiceScoreRingColor(percent)}
                trailColor="#e6e9ef"
                format={(p) => `${p ?? 0}%`}
                aria-label={`Réussite : ${percent} pour cent`}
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

  if (!item) return null;

  const itemOk = checked ? gradeAnalyzeItem(item, placement) : null;

  return (
    <div className="lexigo-grammaire-analyze">
      <ExerciseFeedbackToast
        visible={feedbackVisible}
        ok={feedbackOk}
        text={feedbackText}
        celebrate={feedbackCelebrate}
      />

      <div className="lexigo-textes-quiz-progress">
        <Typography.Text type="secondary">
          Phrase {safeIndex + 1} / {total}
        </Typography.Text>
      </div>

      <Typography.Text strong className="lexigo-textes-quiz-prompt">
        {item.prompt}
      </Typography.Text>

      <div className="lexigo-grammaire-analyze-bank" aria-label="Étiquettes">
        {PHRASE_LABELS.map((lab) => {
          const used = usedLabels.has(lab.id);
          return (
            <button
              key={lab.id}
              type="button"
              className={[
                "lexigo-grammaire-analyze-chip",
                `lexigo-grammaire-analyze-chip--${lab.id}`,
                used ? "lexigo-grammaire-analyze-chip--used" : "",
                selectedLabel === lab.id ? "lexigo-grammaire-analyze-chip--selected" : "",
                dragLabel === lab.id ? "lexigo-grammaire-analyze-chip--dragging" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              draggable={!checked && !used}
              disabled={checked || used}
              onClick={() => {
                if (checked || used) return;
                setSelectedLabel((prev) => (prev === lab.id ? null : lab.id));
              }}
              onDragStart={(e) => {
                if (checked || used) {
                  e.preventDefault();
                  return;
                }
                e.dataTransfer.setData(LABEL_MIME, lab.id);
                e.dataTransfer.setData("text/plain", lab.id);
                e.dataTransfer.effectAllowed = "move";
                dragLabelRef.current = lab.id;
                setDragLabel(lab.id);
                setSelectedLabel(null);
              }}
              onDragEnd={() => {
                dragLabelRef.current = null;
                setDragLabel(null);
              }}
            >
              {lab.label}
            </button>
          );
        })}
      </div>

      <div className="lexigo-grammaire-analyze-sentence" aria-label="Phrase à analyser">
        {item.segments.map((seg) => {
          const assigned = placement[seg.id];
          const labelable = seg.correctLabel != null;
          const isDropTarget = dragLabel != null && labelable && !checked;
          const showFeedback = checked && labelable;
          const segOk = showFeedback && assigned === seg.correctLabel;
          const segKo = showFeedback && assigned !== seg.correctLabel;

          if (!labelable) {
            return (
              <span key={seg.id} className="lexigo-grammaire-analyze-punct">
                {seg.text}
              </span>
            );
          }

          return (
            <button
              key={seg.id}
              type="button"
              className={[
                "lexigo-grammaire-analyze-slot",
                assigned ? "lexigo-grammaire-analyze-slot--filled" : "",
                assigned ? `lexigo-grammaire-analyze-slot--${assigned}` : "",
                isDropTarget ? "lexigo-grammaire-analyze-slot--drop" : "",
                selectedLabel && !checked ? "lexigo-grammaire-analyze-slot--clickable" : "",
                segOk ? "lexigo-grammaire-analyze-slot--ok" : "",
                segKo ? "lexigo-grammaire-analyze-slot--ko" : "",
              ]
                .filter(Boolean)
                .join(" ")}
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
                e.dataTransfer.dropEffect = "move";
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (checked) return;
                const raw =
                  e.dataTransfer.getData(LABEL_MIME) ||
                  e.dataTransfer.getData("text/plain") ||
                  dragLabelRef.current ||
                  "";
                if (
                  raw === "sujet" ||
                  raw === "verbe" ||
                  raw === "cvd" ||
                  raw === "agent"
                ) {
                  assignLabel(seg.id, raw);
                }
                dragLabelRef.current = null;
                setDragLabel(null);
              }}
            >
              <span className="lexigo-grammaire-analyze-slot-text">{seg.text}</span>
              {assigned ? (
                <span className="lexigo-grammaire-analyze-slot-tag">
                  {phraseLabelById(assigned)}
                </span>
              ) : (
                <span className="lexigo-grammaire-analyze-slot-hint">Déposer</span>
              )}
            </button>
          );
        })}
      </div>

      {checked && itemOk === false ? (
        <Typography.Paragraph type="secondary" style={{ margin: "12px 0 0", fontSize: 13 }}>
          Correction :{" "}
          {item.segments
            .filter((s) => s.correctLabel)
            .map((s) => `${s.text} → ${phraseLabelById(s.correctLabel!)}`)
            .join(" · ")}
        </Typography.Paragraph>
      ) : null}

      <div className="lexigo-geometry-quiz-actions lexigo-textes-quiz-actions">
        {!checked ? (
          <Button
            type="primary"
            size="large"
            icon={<LikeOutlined />}
            disabled={!canValidate}
            onClick={() => {
              if (!item) return;
              const ok = gradeAnalyzeItem(item, placements[item.id] ?? {});
              const text = pickExerciseFeedback(ok);
              const isLast = safeIndex >= total - 1;
              setChecked(true);
              showFeedback(ok, text, isLast ? { onHidden: () => setFinished(true) } : undefined);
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
              if (safeIndex >= total - 1) {
                setFinished(true);
              } else {
                setIndex(safeIndex + 1);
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
                Phrase suivante <RightOutlined />
              </>
            )}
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
