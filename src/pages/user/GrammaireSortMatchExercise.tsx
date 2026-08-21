import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { Button, Progress, Typography } from "antd";
import { LikeOutlined, ReadOutlined, RightOutlined } from "@ant-design/icons";
import { BarbellOutlined } from "../../components/BarbellOutlined";
import {
  ExerciseFeedbackToast,
  pickExerciseFeedback,
  useExerciseFeedbackToast,
} from "../../components/ExerciseFeedbackToast";
import {
  chipDisplayParts,
  gradeSortMatchPlacementScore,
  gradeSortMatchScreen,
  isChipCorrectForSlot,
  shuffleSortMatchItems,
  type SortMatchChip,
  type SortMatchPlacement,
  type SortMatchQuiz,
  type SortMatchScreen,
} from "../../francais/grammaire/sortMatchExercises";
import { wordClassCssModifier } from "../../francais/grammaire/wordClassColors";
import {
  getPracticeScoreFeedback,
  practiceScoreRingColor,
} from "../../conjugation/practiceScoreFeedback";

type Props = {
  quiz: SortMatchQuiz;
  onExit: () => void;
  onBackToExercises: () => void;
};

const CHIP_MIME = "application/x-lexigo-sort-chip";

function chipWordClassClass(
  chip: SortMatchChip,
  screen: SortMatchScreen,
): string {
  const id = chip.wordClass ?? screen.wordClass;
  return id ? wordClassCssModifier(id) : "";
}

function ChipLabel({ chip }: { chip: SortMatchChip }) {
  return (
    <>
      {chipDisplayParts(chip).map((part, i) =>
        part.accent ? (
          <span key={`${chip.id}-${i}`} className="lexigo-sort-match-accent">
            {part.text}
          </span>
        ) : (
          <span key={`${chip.id}-${i}`}>{part.text}</span>
        ),
      )}
    </>
  );
}

/** Exercice ranger / relier (bacs, paires, tableau). */
export function GrammaireSortMatchExercise(props: Props) {
  const { quiz, onExit, onBackToExercises } = props;
  const [index, setIndex] = useState(0);
  const [placements, setPlacements] = useState<Record<string, SortMatchPlacement>>({});
  const [checked, setChecked] = useState(false);
  const [finished, setFinished] = useState(false);
  const [dragChip, setDragChip] = useState<string | null>(null);
  const [selectedChip, setSelectedChip] = useState<string | null>(null);
  const [shuffledChipsByScreen, setShuffledChipsByScreen] = useState<
    Record<string, readonly SortMatchChip[]>
  >({});
  const dragChipRef = useRef<string | null>(null);
  const dropSucceededRef = useRef(false);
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

  useEffect(() => {
    if (!screen) return;
    setShuffledChipsByScreen((prev) => {
      if (prev[screen.id]) return prev;
      return { ...prev, [screen.id]: shuffleSortMatchItems(screen.chips) };
    });
  }, [screen]);

  const reshuffleAllScreens = () => {
    const next: Record<string, readonly SortMatchChip[]> = {};
    for (const s of quiz.screens) {
      next[s.id] = shuffleSortMatchItems(s.chips);
    }
    setShuffledChipsByScreen(next);
  };

  const placement = screen ? (placements[screen.id] ?? {}) : {};
  const result = finished
    ? gradeSortMatchPlacementScore(quiz.screens, placements)
    : null;
  const screenOk = checked && screen ? gradeSortMatchScreen(screen, placement) : null;
  const scoreFeedback = useMemo(() => {
    if (!result) return null;
    return getPracticeScoreFeedback(result.score, result.total, result.percent + result.score);
  }, [result]);

  const displayChips = screen
    ? (shuffledChipsByScreen[screen.id] ?? screen.chips)
    : [];
  const usedChips = useMemo(() => new Set(Object.keys(placement)), [placement]);

  const placeChip = (targetId: string, chipId: string) => {
    if (!screen || checked) return;
    setPlacements((prev) => {
      const current = { ...(prev[screen.id] ?? {}) };
      for (const [cid, tid] of Object.entries(current)) {
        if (cid === chipId) delete current[cid];
        else if (screen.mode !== "bins" && tid === targetId) delete current[cid];
      }
      current[chipId] = targetId;
      return { ...prev, [screen.id]: current };
    });
    setSelectedChip(null);
  };

  const clearChip = (chipId: string) => {
    if (!screen || checked) return;
    setPlacements((prev) => {
      const current = { ...(prev[screen.id] ?? {}) };
      delete current[chipId];
      return { ...prev, [screen.id]: current };
    });
  };

  const chipInTarget = (targetId: string): SortMatchChip | undefined => {
    const chipId = Object.entries(placement).find(([, tid]) => tid === targetId)?.[0];
    return chipId ? screen?.chips.find((c) => c.id === chipId) : undefined;
  };

  /** Clic sur une étiquette déjà placée : sélectionner (bouger) ou recliquer → banque. */
  const onPlacedChipClick = (chipId: string) => {
    if (checked) return;
    if (selectedChip === chipId) {
      clearChip(chipId);
      setSelectedChip(null);
      return;
    }
    setSelectedChip(chipId);
  };

  const onChipDragStart = (chipId: string, e: DragEvent) => {
    if (checked) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData(CHIP_MIME, chipId);
    e.dataTransfer.setData("text/plain", chipId);
    e.dataTransfer.effectAllowed = "move";
    dropSucceededRef.current = false;
    dragChipRef.current = chipId;
    setDragChip(chipId);
    setSelectedChip(null);
  };

  const markDropSucceeded = () => {
    dropSucceededRef.current = true;
  };

  /** Lâcher hors cible → l’étiquette revient dans la banque du haut. */
  const onChipDragEnd = () => {
    const id = dragChipRef.current;
    if (!checked && id && !dropSucceededRef.current) {
      clearChip(id);
      setSelectedChip(null);
    }
    dropSucceededRef.current = false;
    dragChipRef.current = null;
    setDragChip(null);
  };

  const readDraggedChipId = (e: DragEvent): string =>
    e.dataTransfer.getData(CHIP_MIME) ||
    e.dataTransfer.getData("text/plain") ||
    dragChipRef.current ||
    "";

  const validateScreen = () => {
    if (!screen) return;
    const ok = gradeSortMatchScreen(screen, placements[screen.id] ?? {});
    const text = pickExerciseFeedback(ok);
    const isLast = safeIndex >= total - 1;
    setChecked(true);
    showFeedback(ok, text, isLast ? { onHidden: () => setFinished(true) } : undefined);
  };

  const expectedCount =
    screen?.mode === "bins"
      ? screen.chips.length
      : (screen?.mode === "table" ? screen.tableRows : screen?.slots)?.length ?? 0;
  const canValidate = Object.keys(placement).length >= expectedCount;

  if (finished && result && scoreFeedback) {
    return (
      <div className="lexigo-sort-match">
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
                  reshuffleAllScreens();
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

  const hasTableContext =
    screen.mode === "table" && Boolean(screen.tableRows?.some((r) => r.context));
  /** Phrase avec trou ___ : dépôt inline → 2 colonnes (Phrase | Rôle). */
  const tableInlineBlanks =
    hasTableContext &&
    Boolean(
      screen.tableRows?.length &&
        screen.tableRows.every((r) => (r.context ?? "").includes("___")),
    );
  /** Largeur des trous = plus grande étiquette de l’écran (en `ch`). */
  const inlineDropCh = (() => {
    let max = 2;
    for (const chip of screen.chips) {
      const len = chip.parts
        ? chip.parts.reduce((n, p) => n + p.text.length, 0)
        : chip.label.length;
      if (len > max) max = len;
    }
    return max;
  })();
  const bankChips = displayChips.filter((c) => !usedChips.has(c.id));

  const renderDropZone = (targetId: string, hint: string, opts?: { inline?: boolean }) => {
    const filled = chipInTarget(targetId);
    const dropActive = dragChip != null && !checked;
    const pairSlot =
      screen.mode === "pair" || screen.mode === "table"
        ? (screen.mode === "table" ? screen.tableRows : screen.slots)?.find((r) => r.id === targetId)
        : undefined;
    const showOk =
      checked &&
      filled != null &&
      (screen.mode === "bins"
        ? filled.correctBinId === targetId
        : pairSlot
          ? isChipCorrectForSlot(filled, pairSlot)
          : false);
    const showKo = checked && filled != null && !showOk;

    return (
      <button
        type="button"
        className={[
          "lexigo-sort-match-drop",
          opts?.inline ? "lexigo-sort-match-drop--inline" : "",
          filled ? "lexigo-sort-match-drop--filled" : "",
          filled ? chipWordClassClass(filled, screen) : "",
          selectedChip === filled?.id && !checked ? "lexigo-sort-match-drop--selected" : "",
          dropActive ? "lexigo-sort-match-drop--active" : "",
          (selectedChip || filled) && !checked ? "lexigo-sort-match-drop--clickable" : "",
          showOk ? "lexigo-sort-match-drop--ok" : "",
          showKo ? "lexigo-sort-match-drop--ko" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        style={
          opts?.inline
            ? {
                width: `calc(${inlineDropCh}ch + 20px)`,
                minWidth: `calc(${inlineDropCh}ch + 20px)`,
              }
            : undefined
        }
        disabled={checked}
        onClick={() => {
          if (checked) return;
          if (selectedChip) {
            placeChip(targetId, selectedChip);
            return;
          }
          if (filled) onPlacedChipClick(filled.id);
        }}
        draggable={Boolean(filled) && !checked}
        onDragStart={(e) => {
          if (!filled || checked) {
            e.preventDefault();
            return;
          }
          onChipDragStart(filled.id, e);
        }}
        onDragEnd={onChipDragEnd}
        onDragOver={(e) => {
          if (checked) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = "move";
        }}
        onDrop={(e) => {
          e.preventDefault();
          if (checked) return;
          const id = readDraggedChipId(e);
          if (id) {
            markDropSucceeded();
            placeChip(targetId, id);
          }
          dragChipRef.current = null;
          setDragChip(null);
        }}
      >
        {filled ? <ChipLabel chip={filled} /> : <span className="lexigo-sort-match-drop-hint">{hint}</span>}
      </button>
    );
  };

  const renderContextWithInlineBlank = (row: {
    id: string;
    context?: string;
  }) => {
    const ctx = row.context ?? "";
    const parts = ctx.split("___");
    if (parts.length < 2) return ctx;
    return (
      <span className="lexigo-sort-match-table-phrase">
        {parts[0]}
        {renderDropZone(row.id, "…", { inline: true })}
        {parts.slice(1).join("___")}
      </span>
    );
  };

  const pairHasMixedSides = Boolean(
    screen.slots?.some((s) => (s.chipSide ?? "before") === "after"),
  );

  const pairColumnLabels = pairHasMixedSides
    ? { left: "Mot", right: "Mot", caption: "Nom et adjectif" as string | null }
    : screen.wordClass === "adjectif"
      ? { left: "Adjectif", right: "Nom", caption: null }
      : screen.wordClass === "determinant"
        ? { left: "Déterminant", right: "Nom", caption: null }
        : screen.wordClass === "preposition"
          ? { left: "Préposition", right: "Groupe", caption: null }
          : { left: "Mot", right: "Nom", caption: null };

  const tableHeaders = screen.tableHeaders ?? {
    context: "Phrase",
    anchor: "Nom",
    chip: "Pronom",
  };

  return (
    <div className="lexigo-sort-match">
      <ExerciseFeedbackToast
        visible={feedbackVisible}
        ok={feedbackOk}
        text={feedbackText}
        celebrate={feedbackCelebrate}
      />

      <Typography.Text strong className="lexigo-textes-quiz-prompt">
        {screen.prompt}
      </Typography.Text>

      {screen.contextLines && screen.contextLines.length > 0 ? (
        <div className="lexigo-sort-match-context">
          {screen.contextLines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      ) : null}

      <div
        className={[
          "lexigo-sort-match-bank",
          dragChip && !checked ? "lexigo-sort-match-bank--drop" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-label="Mots à placer"
        onDragOver={(e) => {
          if (checked || !dragChip) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = "move";
        }}
        onDrop={(e) => {
          e.preventDefault();
          if (checked) return;
          const id = readDraggedChipId(e);
          if (id) {
            markDropSucceeded();
            clearChip(id);
            setSelectedChip(null);
          }
          dragChipRef.current = null;
          setDragChip(null);
        }}
      >
        {bankChips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            className={[
              "lexigo-sort-match-chip",
              chipWordClassClass(chip, screen),
              selectedChip === chip.id ? "lexigo-sort-match-chip--selected" : "",
              dragChip === chip.id ? "lexigo-sort-match-chip--dragging" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            draggable={!checked}
            disabled={checked}
            onClick={() => {
              if (checked) return;
              setSelectedChip((cur) => (cur === chip.id ? null : chip.id));
            }}
            onDragStart={(e) => onChipDragStart(chip.id, e)}
            onDragEnd={onChipDragEnd}
          >
            <ChipLabel chip={chip} />
          </button>
        ))}
        {bankChips.length === 0 && dragChip ? (
          <span className="lexigo-sort-match-drop-hint">Relâcher ici pour ranger</span>
        ) : null}
      </div>

      {screen.mode === "bins" && screen.bins ? (
        <div className="lexigo-sort-match-bins">
          {screen.bins.map((bin) => {
            const inBin = screen.chips.filter((c) => placement[c.id] === bin.id);
            const dropActive = dragChip != null && !checked;
            return (
              <div
                key={bin.id}
                className={[
                  "lexigo-sort-match-bin",
                  dropActive ? "lexigo-sort-match-bin--drop" : "",
                  selectedChip && !checked ? "lexigo-sort-match-bin--clickable" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onDragOver={(e) => {
                  if (checked) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (checked) return;
                  const id = readDraggedChipId(e);
                  if (id) {
                    markDropSucceeded();
                    placeChip(bin.id, id);
                  }
                  dragChipRef.current = null;
                  setDragChip(null);
                }}
                onClick={() => {
                  if (checked || !selectedChip) return;
                  placeChip(bin.id, selectedChip);
                }}
              >
                <Typography.Text strong>{bin.label}</Typography.Text>
                <div className="lexigo-sort-match-bin-filled">
                  {inBin.length === 0 ? (
                    <span className="lexigo-sort-match-drop-hint">Déposer ici</span>
                  ) : (
                    inBin.map((c) => {
                      const ok = checked && c.correctBinId === bin.id;
                      const ko = checked && c.correctBinId !== bin.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          className={[
                            "lexigo-sort-match-chip",
                            "lexigo-sort-match-chip--in-bin",
                            chipWordClassClass(c, screen),
                            selectedChip === c.id ? "lexigo-sort-match-chip--selected" : "",
                            dragChip === c.id ? "lexigo-sort-match-chip--dragging" : "",
                            ok ? "lexigo-sort-match-chip--ok" : "",
                            ko ? "lexigo-sort-match-chip--ko" : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                          draggable={!checked}
                          disabled={checked}
                          onClick={(e) => {
                            e.stopPropagation();
                            onPlacedChipClick(c.id);
                          }}
                          onDragStart={(e) => {
                            e.stopPropagation();
                            onChipDragStart(c.id, e);
                          }}
                          onDragEnd={onChipDragEnd}
                        >
                          <ChipLabel chip={c} />
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {screen.mode === "pair" && screen.slots ? (
        <table className="lexigo-sort-match-table">
          <thead>
            {pairColumnLabels.caption ? (
              <tr>
                <th colSpan={2}>{pairColumnLabels.caption}</th>
              </tr>
            ) : (
              <tr>
                <th>{pairColumnLabels.left}</th>
                <th>{pairColumnLabels.right}</th>
              </tr>
            )}
          </thead>
          <tbody>
            {screen.slots.map((slot) => {
              const after = (slot.chipSide ?? "before") === "after";
              const drop = renderDropZone(slot.id, "…");
              const nom = <span className="lexigo-sort-match-anchor">{slot.anchor}</span>;
              return (
                <tr key={slot.id}>
                  <td>{after ? nom : drop}</td>
                  <td>{after ? drop : nom}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : null}

      {screen.mode === "table" && screen.tableRows ? (
        <table
          className={[
            "lexigo-sort-match-table",
            hasTableContext ? "lexigo-sort-match-table--with-context" : "",
            tableInlineBlanks ? "lexigo-sort-match-table--inline-blanks" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <thead>
            <tr>
              {hasTableContext ? <th>{tableHeaders.context ?? "Phrase"}</th> : null}
              <th>{tableHeaders.anchor}</th>
              {!tableInlineBlanks ? <th>{tableHeaders.chip}</th> : null}
            </tr>
          </thead>
          <tbody>
            {screen.tableRows.map((row) => (
              <tr key={row.id}>
                {hasTableContext ? (
                  <td className="lexigo-sort-match-table-context">
                    {tableInlineBlanks
                      ? renderContextWithInlineBlank(row)
                      : (row.context ?? "")}
                  </td>
                ) : null}
                <td>{row.anchor}</td>
                {!tableInlineBlanks ? (
                  <td>{renderDropZone(row.id, "Déposer")}</td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}

      <div className="lexigo-geometry-quiz-actions lexigo-textes-quiz-actions">
        {checked ? (
          <>
            {screenOk === false ? (
              <Button
                size="large"
                onClick={() => {
                  hideFeedback();
                  setChecked(false);
                  setSelectedChip(null);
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
                  setIndex(safeIndex + 1);
                  setChecked(false);
                  setSelectedChip(null);
                }
              }}
            >
              {safeIndex >= total - 1 ? (
                <>
                  Voir le score <RightOutlined />
                </>
              ) : (
                <>
                  Écran suivant <RightOutlined />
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
