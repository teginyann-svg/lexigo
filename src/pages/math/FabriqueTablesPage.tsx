import React from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Alert, Button, Input, Spin } from "antd";
import { isValidFabriqueTable, productsNeedTwoRows } from "../../math/fabrique/fabriqueHelpers";
import { getTableProgress, resolvePlayTier } from "../../math/fabrique/fabriqueGame";
import { useFabriqueProgressLoader, useFabriqueSession } from "../../math/fabrique/useFabriqueSession";
import type { FabriqueBuildState, FabriqueGameState, FabriqueStep, FabriqueTier } from "../../math/fabrique/fabriqueTypes";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { PARENT_LOGIN_PATH, USER_HOME_PATH } from "../../routes/appPaths";
import { usePlayAccess } from "../../hooks/usePlayAccess";
import { PlayPaywallScreen } from "../play/PlayPaywallScreen";
import { isFabriqueTableInCourse, getMultiplicationCourse } from "../../math/multiplicationCourse";
import { courseSelectionToSearchParams, FABRIQUE_VIEW } from "../../userCourseNav";

function parseTable(raw: string | null): number {
  const n = Number(raw);
  return isValidFabriqueTable(n) ? n : 2;
}

function parseTier(raw: string | null): FabriqueTier {
  const n = Number(raw);
  if (n === 2 || n === 3) return n;
  return 1;
}

function parseAnnee(raw: string | null): string {
  const trimmed = raw?.trim();
  return trimmed && /^\d+$/.test(trimmed) ? trimmed : "9";
}

const FABRIQUE_JUSTE_STAR_SRC = "/play/swipe/star-burst.svg";
const FABRIQUE_ROBOT_HAPPY_SRC = "/calculy/robot-happy.png";
const FABRIQUE_ERROR_X_SRC = "/calculy/error-x.svg";
const FABRIQUE_ROBOT_MAD_SRC = "/calculy/robot-mad.png";

const STEP_INTRO: Record<FabriqueStep, string> = {
  observe: "Observe ce qu'il se passe...",
  complete: "Complète les trous pour comprendre la régularité.",
  build: "Remets les résultats dans l'ordre sur la ligne.",
  play: "Trouve les bonnes réponses.",
};

function repairPercent(stepIdx: number, stepCount: number, state: FabriqueGameState): number {
  if (state.tableComplete) return 100;
  const stepSize = 100 / stepCount;
  let pct = (stepIdx - 1) * stepSize;
  if (state.step === "play" && state.play.queue.length > 0) {
    pct += Math.round((state.play.currentIndex / state.play.queue.length) * stepSize);
  }
  return Math.min(pct, 99);
}

type FabriqueProductGridProps = {
  products: number[];
  /** Nombre de produits visibles (observe) ; omis = tout afficher */
  visibleCount?: number;
  compact?: boolean;
  /** Observer : réserve la place pour tous les produits dès le début */
  reserveLayout?: boolean;
};

function FabriqueProductGrid({ products, visibleCount, compact, reserveLayout }: FabriqueProductGridProps) {
  const count = visibleCount ?? products.length;
  const twoRows = productsNeedTwoRows(products);
  const itemClass = compact
    ? "lexigo-fabrique-column-item lexigo-fabrique-column-item--small"
    : "lexigo-fabrique-column-item";
  const ItemTag = compact ? "span" : "div";

  function renderItems(items: number[], startIndex: number) {
    if (reserveLayout) {
      return items.map((value, i) => {
        const index = startIndex + i;
        const visible = index < count;
        return (
          <ItemTag
            key={`${value}-${index}`}
            className={`${itemClass}${visible ? "" : " lexigo-fabrique-column-item--reserved"}`}
            aria-hidden={!visible}
          >
            {value}
          </ItemTag>
        );
      });
    }

    return items
      .map((value, i) => ({ value, index: startIndex + i }))
      .filter(({ index }) => index < count)
      .map(({ value, index }) => (
        <ItemTag key={`${value}-${index}`} className={itemClass}>
          {value}
        </ItemTag>
      ));
  }

  if (reserveLayout) {
    return (
      <div
        className={`lexigo-fabrique-column lexigo-fabrique-column--observe${compact ? " lexigo-fabrique-column--compact" : ""}`}
      >
        {renderItems(products, 0)}
      </div>
    );
  }

  if (count === 0) return null;

  if (twoRows) {
    const row1 = renderItems(products.slice(0, 5), 0);
    const row2 = renderItems(products.slice(5, 10), 5);
    return (
      <div
        className={`lexigo-fabrique-column lexigo-fabrique-column--split${compact ? " lexigo-fabrique-column--compact" : ""}`}
      >
        <div className="lexigo-fabrique-column-row">{row1}</div>
        <div className="lexigo-fabrique-column-row">{row2}</div>
      </div>
    );
  }

  const visible = products.slice(0, count);
  return (
    <div className={`lexigo-fabrique-column${compact ? " lexigo-fabrique-column--compact" : ""}`}>
      {visible.map((value, index) => (
        <ItemTag key={`${value}-${index}`} className={itemClass}>
          {value}
        </ItemTag>
      ))}
    </div>
  );
}

type FabriqueAnswerFeedback = "correct" | "incorrect";

type GameScreenProps = {
  table: number;
  tier: FabriqueTier;
  stepIndex: number;
  stepCount: number;
  stepLabel: string;
  repairPct: number;
  answerFeedback?: FabriqueAnswerFeedback;
  onDismissFeedback?: () => void;
  robotJump?: boolean;
  intro: string;
  panel: React.ReactNode;
  cta?: React.ReactNode;
};

const FABRIQUE_REPAIR_MID_PCT = 75;
const FABRIQUE_REPAIR_FULL_PCT = 100;

function defaultRobotSrc(repairPct: number): string {
  if (repairPct >= FABRIQUE_REPAIR_FULL_PCT) return "/calculy/robot-restored.png";
  if (repairPct >= FABRIQUE_REPAIR_MID_PCT) return "/calculy/robot-half.png";
  return "/calculy/robot-sad.png";
}

function repairValueModifier(repairPct: number): string {
  if (repairPct >= FABRIQUE_REPAIR_FULL_PCT) return " lexigo-fabrique-repair-value--full";
  if (repairPct >= FABRIQUE_REPAIR_MID_PCT) return " lexigo-fabrique-repair-value--mid";
  return "";
}

const FABRIQUE_CHIP_FLY_MS = 380;

type FabriqueChipFly = {
  value: number;
  slotIndex: number;
  from: DOMRect;
  to: DOMRect;
};

type CarryChip = {
  value: number;
  x: number;
  y: number;
  size: number;
};

function chipRectFromCenter(x: number, y: number, size: number): DOMRect {
  return new DOMRect(x - size / 2, y - size / 2, size, size);
}

type FabriqueBuildPanelProps = {
  build: FabriqueBuildState;
  buildError: boolean;
  onSelectChip: (value: number) => void;
  onPlaceChip: (slotIndex: number) => void;
  onClearSlot: (slotIndex: number) => void;
};

function FabriqueBuildPanel({
  build,
  buildError,
  onSelectChip,
  onPlaceChip,
  onClearSlot,
}: FabriqueBuildPanelProps) {
  const poolRef = React.useRef<HTMLDivElement>(null);
  const slotsRef = React.useRef<HTMLDivElement>(null);
  const [carryChip, setCarryChip] = React.useState<CarryChip | null>(null);
  const [flyChip, setFlyChip] = React.useState<FabriqueChipFly | null>(null);
  const [landedSlot, setLandedSlot] = React.useState<number | null>(null);
  const [hoverSlot, setHoverSlot] = React.useState<number | null>(null);
  const [animating, setAnimating] = React.useState(false);
  const reduceMotion = React.useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  React.useEffect(() => {
    setCarryChip(null);
    setFlyChip(null);
    setLandedSlot(null);
    setHoverSlot(null);
    setAnimating(false);
  }, [build.shuffled]);

  React.useEffect(() => {
    if (carryChip || flyChip || animating || build.selectedChip === null || reduceMotion) return;

    function resumeAtCursor(e: PointerEvent) {
      const poolBtn = poolRef.current?.querySelector<HTMLButtonElement>(
        `button[data-pool-value="${build.selectedChip}"]:not(:disabled)`,
      );
      if (!poolBtn) return;
      const size = poolBtn.getBoundingClientRect().width;
      setCarryChip({
        value: build.selectedChip!,
        x: e.clientX,
        y: e.clientY,
        size,
      });
    }

    window.addEventListener("pointermove", resumeAtCursor, { once: true });
    return () => window.removeEventListener("pointermove", resumeAtCursor);
  }, [build.selectedChip, carryChip, flyChip, animating, reduceMotion]);

  React.useEffect(() => {
    if (!carryChip) return;

    document.body.classList.add("lexigo-fabrique-carrying");

    function onMove(e: PointerEvent) {
      setCarryChip((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null));
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setCarryChip(null);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("lexigo-fabrique-carrying");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [carryChip]);

  function pickUpChip(e: React.PointerEvent<HTMLButtonElement>, value: number) {
    if (animating) return;
    onSelectChip(value);
    if (reduceMotion) return;
    const size = e.currentTarget.getBoundingClientRect().width;
    setCarryChip({ value, x: e.clientX, y: e.clientY, size });
  }

  function depositOnSlot(slotIndex: number) {
    if (animating) return;

    const placed = build.placed[slotIndex];
    const activeValue = build.selectedChip ?? carryChip?.value ?? null;

    if (activeValue === null) {
      if (placed !== null) onClearSlot(slotIndex);
      return;
    }
    if (placed !== null) return;

    const slotBtn = slotsRef.current?.querySelector<HTMLButtonElement>(`button[data-slot-index="${slotIndex}"]`);
    if (!slotBtn) return;

    const carryOrigin = carryChip ? chipRectFromCenter(carryChip.x, carryChip.y, carryChip.size) : null;
    setCarryChip(null);

    if (reduceMotion) {
      onPlaceChip(slotIndex);
      setLandedSlot(slotIndex);
      window.setTimeout(() => setLandedSlot(null), 220);
      return;
    }

    const poolBtn = poolRef.current?.querySelector<HTMLButtonElement>(
      `button[data-pool-value="${activeValue}"]:not(:disabled)`,
    );
    const from = carryOrigin ?? poolBtn?.getBoundingClientRect();
    if (!from) {
      onPlaceChip(slotIndex);
      return;
    }

    setAnimating(true);
    setFlyChip({
      value: activeValue,
      slotIndex,
      from,
      to: slotBtn.getBoundingClientRect(),
    });

    window.setTimeout(() => {
      onPlaceChip(slotIndex);
      setFlyChip(null);
      setLandedSlot(slotIndex);
      setAnimating(false);
      window.setTimeout(() => setLandedSlot(null), 220);
    }, FABRIQUE_CHIP_FLY_MS);
  }

  const hiddenPoolValue = carryChip?.value ?? flyChip?.value ?? null;

  return (
    <>
      {carryChip && typeof document !== "undefined"
        ? createPortal(
            <div
              className="lexigo-fabrique-chip-carry"
              style={{
                left: carryChip.x,
                top: carryChip.y,
                width: carryChip.size,
                height: carryChip.size,
              }}
              aria-hidden
            >
              {carryChip.value}
            </div>,
            document.body,
          )
        : null}
      {flyChip && typeof document !== "undefined"
        ? createPortal(
            <div
              className="lexigo-fabrique-chip-fly"
              style={{
                left: flyChip.from.left,
                top: flyChip.from.top,
                width: flyChip.from.width,
                height: flyChip.from.height,
                ["--fly-dx" as string]: `${flyChip.to.left - flyChip.from.left}px`,
                ["--fly-dy" as string]: `${flyChip.to.top - flyChip.from.top}px`,
              }}
              aria-hidden
            >
              {flyChip.value}
            </div>,
            document.body,
          )
        : null}
      <div ref={slotsRef} className="lexigo-fabrique-build-slots">
        {build.placed.map((value, index) => {
          const isFlyingTarget = flyChip?.slotIndex === index;
          const displayValue = isFlyingTarget ? null : value;
          const canDrop = carryChip !== null || build.selectedChip !== null;
          const isDropTarget = canDrop && displayValue === null && hoverSlot === index;
          return (
            <button
              key={`slot-${index}`}
              type="button"
              data-slot-index={index}
              disabled={animating}
              className={`lexigo-fabrique-chip lexigo-fabrique-chip--slot${displayValue !== null ? " lexigo-fabrique-chip--filled" : ""}${isDropTarget ? " lexigo-fabrique-chip--drop-target" : ""}${landedSlot === index ? " lexigo-fabrique-chip--landed" : ""}`}
              onPointerEnter={() => setHoverSlot(index)}
              onPointerLeave={() => setHoverSlot((current) => (current === index ? null : current))}
              onClick={() => depositOnSlot(index)}
            >
              {displayValue ?? "?"}
            </button>
          );
        })}
      </div>
      <div ref={poolRef} className="lexigo-fabrique-build-pool">
        {build.shuffled.map((value, index) => {
          const used = build.placed.filter((v) => v === value).length;
          const total = build.shuffled.filter((v) => v === value).length;
          const disabled = used >= total;
          const isHiddenSource = hiddenPoolValue === value && !disabled;
          return (
            <button
              key={`pool-${index}-${value}`}
              type="button"
              data-pool-value={value}
              disabled={disabled || animating}
              className={`lexigo-fabrique-chip${build.selectedChip === value ? " lexigo-fabrique-chip--selected" : ""}${isHiddenSource ? " lexigo-fabrique-chip--fly-source" : ""}`}
              onPointerDown={(e) => {
                if (disabled || animating) return;
                pickUpChip(e, value);
              }}
            >
              {value}
            </button>
          );
        })}
      </div>
      <p className="lexigo-fabrique-hint">Choisis un nombre et dépose-le sur un « ? ».</p>
      {buildError ? (
        <Alert type="error" showIcon message="L'ordre n'est pas correct." className="lexigo-fabrique-alert" />
      ) : null}
    </>
  );
}

function FabriqueGameScreen({
  table,
  tier,
  stepIndex,
  stepCount,
  stepLabel,
  repairPct,
  answerFeedback,
  onDismissFeedback,
  robotJump = false,
  intro,
  panel,
  cta,
}: GameScreenProps) {
  const repairFull = !answerFeedback && repairPct >= FABRIQUE_REPAIR_FULL_PCT;
  const repairMid =
    !answerFeedback && repairPct >= FABRIQUE_REPAIR_MID_PCT && repairPct < FABRIQUE_REPAIR_FULL_PCT;
  const robotFloatModifier =
    answerFeedback === "correct"
      ? " lexigo-fabrique-robot-float--success"
      : answerFeedback === "incorrect"
        ? " lexigo-fabrique-robot-float--error"
        : repairFull
          ? " lexigo-fabrique-robot-float--repair-full"
          : repairMid
            ? " lexigo-fabrique-robot-float--repair-mid"
            : "";
  const robotKey =
    answerFeedback === "correct"
      ? "happy"
      : answerFeedback === "incorrect"
        ? "mad"
        : repairFull
          ? "restored"
          : repairMid
            ? "half"
            : "sad";
  const robotSrc =
    answerFeedback === "correct"
      ? "/calculy/robot-happy.png"
      : answerFeedback === "incorrect"
        ? "/calculy/robot-mad.png"
        : defaultRobotSrc(repairPct);
  const robotClass =
    answerFeedback === "correct"
      ? " lexigo-fabrique-robot--happy"
      : answerFeedback === "incorrect"
        ? " lexigo-fabrique-robot--mad"
        : robotJump && repairFull
          ? " lexigo-fabrique-robot--jump"
          : repairMid
            ? " lexigo-fabrique-robot--half"
            : "";

  return (
    <div className="lexigo-fabrique-game-stage">
      {answerFeedback === "correct" && typeof document !== "undefined"
        ? createPortal(
            <div
              className="lexigo-fabrique-juste-overlay"
              aria-live="polite"
              role="button"
              tabIndex={0}
              aria-label="Continuer"
              onClick={onDismissFeedback}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onDismissFeedback?.();
                }
              }}
            >
              <div className="lexigo-fabrique-juste-celebration">
                <div className="lexigo-fabrique-juste-hero">
                  <img
                    src={FABRIQUE_JUSTE_STAR_SRC}
                    alt=""
                    className="lexigo-fabrique-juste-star"
                    aria-hidden
                  />
                  <img
                    src={FABRIQUE_ROBOT_HAPPY_SRC}
                    alt=""
                    className="lexigo-fabrique-juste-robot"
                    aria-hidden
                  />
                </div>
                <p className="lexigo-fabrique-juste">Juste!!!</p>
              </div>
            </div>,
            document.querySelector(".lexigo-fabrique-page--game") ?? document.body,
          )
        : null}
      {answerFeedback === "incorrect" && typeof document !== "undefined"
        ? createPortal(
            <div
              className="lexigo-fabrique-erreur-overlay"
              aria-live="polite"
              role="button"
              tabIndex={0}
              aria-label="Fermer"
              onClick={onDismissFeedback}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onDismissFeedback?.();
                }
              }}
            >
              <div className="lexigo-fabrique-erreur-celebration">
                <div className="lexigo-fabrique-erreur-hero">
                  <img
                    src={FABRIQUE_ERROR_X_SRC}
                    alt=""
                    className="lexigo-fabrique-erreur-x"
                    aria-hidden
                  />
                  <img
                    src={FABRIQUE_ROBOT_MAD_SRC}
                    alt=""
                    className="lexigo-fabrique-erreur-robot"
                    aria-hidden
                  />
                </div>
                <p className="lexigo-fabrique-erreur-label">Erreur !</p>
              </div>
            </div>,
            document.querySelector(".lexigo-fabrique-page--game") ?? document.body,
          )
        : null}
      <div className="lexigo-fabrique-game-screen">
        <div className={`lexigo-fabrique-robot-float${robotFloatModifier}`}>
          <div className="lexigo-fabrique-feedback-slot">
            {answerFeedback !== "correct" && answerFeedback !== "incorrect" ? (
              <p className="lexigo-fabrique-repair">
                Réparation :{" "}
                <span className={`lexigo-fabrique-repair-value${repairValueModifier(repairPct)}`}>
                  {repairPct}%
                </span>
              </p>
            ) : null}
          </div>
          <div className="lexigo-fabrique-robot-wrap">
            <img
              key={robotKey}
              className={`lexigo-fabrique-robot${robotClass}`}
              src={robotSrc}
              alt=""
              aria-hidden
            />
          </div>
        </div>

        <div className="lexigo-fabrique-game-header">
          <div className="lexigo-fabrique-game-header-main">
            <p className="lexigo-fabrique-table-badge">Table de {table}</p>
            <div className="lexigo-fabrique-etape">
              <p className="lexigo-fabrique-niveau">Niveau : {tier}/3</p>
              <p className="lexigo-fabrique-step-label">
                Étape {stepIndex}/{stepCount} : {stepLabel}
              </p>
              <div className="lexigo-fabrique-steps" aria-label="Étapes">
                {Array.from({ length: stepCount }, (_, i) => i + 1).map((n) => (
                  <span
                    key={n}
                    className={`lexigo-fabrique-step-dot${n === stepIndex ? " lexigo-fabrique-step-dot--active" : n < stepIndex ? " lexigo-fabrique-step-dot--done" : ""}`}
                    aria-current={n === stepIndex ? "step" : undefined}
                  >
                    {n < stepIndex ? "✓" : n}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="lexigo-fabrique-play-area">
          <p className="lexigo-fabrique-intro">{intro}</p>
          <div className="lexigo-fabrique-machine-panel">{panel}</div>
          <div className="lexigo-fabrique-cta-slot">{cta}</div>
        </div>
      </div>
    </div>
  );
}

type InnerProps = {
  table: number;
  tier: FabriqueTier;
  annee: string;
  session: ReturnType<typeof useParentAuth>["session"];
  initialProgress: ReturnType<typeof useFabriqueProgressLoader>["progress"];
  onProgressUpdate?: (progress: ReturnType<typeof useFabriqueProgressLoader>["progress"]) => void;
  onReturnToCatalog?: () => void;
};

function FabriqueGameInner({
  table,
  tier,
  annee,
  session,
  initialProgress,
  onProgressUpdate,
  onReturnToCatalog,
}: InnerProps) {
  const navigate = useNavigate();
  const {
    state,
    progress,
    choices,
    completeError,
    buildError,
    celebrating,
    stepLabel,
    stepIndex,
    stepCount,
    advanceObserve,
    setCompleteValue,
    validateComplete,
    selectBuildChip,
    placeBuildChip,
    clearBuildSlot,
    validateBuild,
    submitPlayAnswer,
    dismissPlayHelp,
    dismissFeedback,
  } = useFabriqueSession({
    table,
    tier,
    annee,
    session,
    initialProgress,
    onComplete: onProgressUpdate,
  });

  const [restoredRobotJump, setRestoredRobotJump] = React.useState(false);
  const validateCompleteRef = React.useRef(validateComplete);
  validateCompleteRef.current = validateComplete;

  React.useEffect(() => {
    setRestoredRobotJump(state.tableComplete);
  }, [state.tableComplete]);

  React.useEffect(() => {
    if (state.step !== "complete" || celebrating || state.tableComplete) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Enter" && e.code !== "NumpadEnter") return;
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const ae = document.activeElement;
      if (!(ae instanceof HTMLElement)) return;
      if (!ae.closest(".lexigo-fabrique-page")) return;
      if (ae.closest(".ant-modal-wrap, .ant-popconfirm")) return;
      const tag = ae.tagName;
      if (tag === "BUTTON" || (tag === "A" && ae.getAttribute("href"))) return;
      if (tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault();
      validateCompleteRef.current();
    }

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [state.step, celebrating, state.tableComplete]);

  function startNextTier() {
    setRestoredRobotJump(false);
    if (tier >= 3) return;
    const nextTier = (tier + 1) as FabriqueTier;
    navigate(
      `/math/fabrique?${new URLSearchParams({
        table: String(table),
        tier: String(nextTier),
        annee,
      }).toString()}`,
    );
  }

  const tierCompleted = getTableProgress(progress, table).tierCompleted;
  const effectiveTierCompleted = state.tableComplete ? Math.max(tierCompleted, tier) : tierCompleted;
  const nextTierAvailable = tier < 3 && effectiveTierCompleted >= tier;

  function backToCatalog() {
    onReturnToCatalog?.();
    const params = courseSelectionToSearchParams(
      {
        classe: { key: annee, label: `${annee}ème` },
        groupe: { key: "math-sciences", label: "Math & sciences" },
        matiere: { key: "mathematiques", label: "Mathématiques", subject: "Mathématiques" },
      },
      { view: FABRIQUE_VIEW },
    );
    navigate(
      { pathname: USER_HOME_PATH, search: `?${params.toString()}` },
      { state: { fabriqueProgress: progress } },
    );
  }

  const repairPct = repairPercent(stepIndex, stepCount, state);
  const products = Array.from({ length: 10 }, (_, i) => table * (i + 1));
  const revealed = state.observe.revealedCount;

  const loginAlert = !session ? (
    <Alert
      className="lexigo-fabrique-login-alert"
      type="info"
      showIcon
      message={
        <>
          Connecte-toi pour sauvegarder ta progression.{" "}
          <Link to={PARENT_LOGIN_PATH}>Connexion parent</Link>
        </>
      }
    />
  ) : null;

  const backFooter = (
    <div className="lexigo-fabrique-footer">
      <Button type="link" className="lexigo-fabrique-back-link" onClick={backToCatalog}>
        ← Retour au catalogue
      </Button>
    </div>
  );

  if (state.tableComplete) {
    return (
      <div className="lexigo-fabrique-game-layout">
        {loginAlert}
        <FabriqueGameScreen
          table={table}
          tier={tier}
          stepIndex={stepCount}
          stepCount={stepCount}
          stepLabel="Terminé"
          repairPct={100}
          robotJump={restoredRobotJump}
          intro={
            tier >= 3
              ? `Bravo !!! Tu as bien travaillé la table de ${table} !`
              : "Bravo ! Tu as réparé Calculy !"
          }
          panel={
            <div className="lexigo-fabrique-end">
              <p>
                Table de {table} · niveau {tier} terminé.
              </p>
            </div>
          }
          cta={
            <div className="lexigo-fabrique-cta-stack">
              {nextTierAvailable ? (
                <Button block className="lexigo-fabrique-cta" onClick={startNextTier}>
                  Niveau {tier + 1} — continuer
                </Button>
              ) : null}
              <Button
                block
                className={nextTierAvailable ? "lexigo-fabrique-cta-secondary" : "lexigo-fabrique-cta"}
                onClick={backToCatalog}
              >
                Retour à Calculy
              </Button>
            </div>
          }
        />
        {backFooter}
      </div>
    );
  }

  let panel: React.ReactNode = null;
  let cta: React.ReactNode = null;

  if (state.step === "observe") {
    panel = (
      <>
        <FabriqueProductGrid products={products} visibleCount={revealed} reserveLayout />
        <p
          className={`lexigo-fabrique-observe-rule${revealed >= 10 ? "" : " lexigo-fabrique-observe-rule--reserved"}`}
        >
          On ajoute {table} à chaque fois !
        </p>
      </>
    );
    cta = (
      <Button block className="lexigo-fabrique-cta" onClick={advanceObserve}>
        {revealed >= 10 ? "Continuer" : "Suivant"}
      </Button>
    );
  }

  if (state.step === "complete") {
    panel = (
      <>
        <div
          className="lexigo-fabrique-equations"
          style={{ "--lexigo-fabrique-equation-label-ch": `${String(table).length + 7}ch` } as React.CSSProperties}
        >
          {state.complete.slots.map((slot, index) => (
            <div key={slot.multiplier} className="lexigo-fabrique-equation">
              <span>
                {table} × {slot.multiplier} =
              </span>
              {slot.hidden ? (
                <Input
                  className="lexigo-fabrique-input"
                  value={slot.userValue}
                  inputMode="numeric"
                  onChange={(e) => setCompleteValue(index, e.target.value)}
                />
              ) : (
                <strong>{table * slot.multiplier}</strong>
              )}
            </div>
          ))}
        </div>
        {completeError ? (
          <Alert type="error" showIcon message="Certaines réponses sont incorrectes." className="lexigo-fabrique-alert" />
        ) : null}
      </>
    );
    cta = (
      <Button block className="lexigo-fabrique-cta" disabled={celebrating} onClick={validateComplete}>
        Valider
      </Button>
    );
  }

  if (state.step === "build" && tier === 1) {
    panel = (
      <FabriqueBuildPanel
        build={state.build}
        buildError={buildError}
        onSelectChip={selectBuildChip}
        onPlaceChip={placeBuildChip}
        onClearSlot={clearBuildSlot}
      />
    );
    cta = (
      <Button block className="lexigo-fabrique-cta" disabled={celebrating} onClick={validateBuild}>
        Valider l&apos;ordre
      </Button>
    );
  }

  if (state.step === "play") {
    panel = (
      <>
        {state.play.queue[state.play.currentIndex] ? (
          <>
            <p className="lexigo-fabrique-question">
              {table} × {state.play.queue[state.play.currentIndex]!.multiplier} = ?
            </p>
            <div className="lexigo-fabrique-choices">
              {choices.map((value) => (
                <Button
                  key={value}
                  size="large"
                  className="lexigo-fabrique-choice-btn"
                  disabled={state.play.showHelp || state.play.awaitingAdvance}
                  onClick={() => submitPlayAnswer(value)}
                >
                  {value}
                </Button>
              ))}
            </div>
          </>
        ) : null}
        <div className="lexigo-fabrique-help-slot" aria-live="polite">
          {state.play.showHelp ? (
            <Alert
              type="warning"
              showIcon
              className="lexigo-fabrique-alert"
              message={state.play.helpText}
              action={
                <Button size="small" onClick={dismissPlayHelp}>
                  Réessayer
                </Button>
              }
            />
          ) : null}
        </div>
      </>
    );
  }

  return (
    <div className="lexigo-fabrique-game-layout">
      {loginAlert}
      <FabriqueGameScreen
        table={table}
        tier={tier}
        stepIndex={stepIndex}
        stepCount={stepCount}
        stepLabel={stepLabel}
        repairPct={repairPct}
        answerFeedback={
          celebrating || (state.step === "play" && state.play.awaitingAdvance)
            ? "correct"
            : (state.step === "play" && state.play.showHelp && state.play.lastCorrect === false) ||
                (state.step === "complete" && completeError) ||
                (state.step === "build" && buildError)
              ? "incorrect"
              : undefined
        }
        onDismissFeedback={dismissFeedback}
        intro={STEP_INTRO[state.step]}
        panel={panel}
        cta={cta}
      />
      {backFooter}
    </div>
  );
}

export function FabriqueTablesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { session } = useParentAuth();
  const { loading: accessLoading, canPlay } = usePlayAccess();
  const table = parseTable(searchParams.get("table"));
  const requestedTier = parseTier(searchParams.get("tier"));
  const annee = parseAnnee(searchParams.get("annee"));
  const { progress, loading, setProgress, reload } = useFabriqueProgressLoader(annee, session);
  const tier = resolvePlayTier(progress, table, requestedTier);

  React.useEffect(() => {
    if (loading || tier === requestedTier) return;
    const params = new URLSearchParams(searchParams);
    params.set("tier", String(tier));
    navigate({ pathname: "/math/fabrique", search: params.toString() }, { replace: true });
  }, [loading, tier, requestedTier, searchParams, navigate]);

  const pageClass = "lexigo-fabrique-page lexigo-fabrique-page--game";

  if (session && accessLoading) {
    return (
      <div className={`${pageClass} lexigo-fabrique-page--loading`}>
        <Spin size="large" />
      </div>
    );
  }

  if (session && !canPlay) {
    return (
      <div className={pageClass}>
        <PlayPaywallScreen variant="parent" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className={`${pageClass} lexigo-fabrique-page--loading`}>
        <Spin size="large" />
      </div>
    );
  }

  if (!isFabriqueTableInCourse(annee, table)) {
    const course = getMultiplicationCourse(annee);
    return (
      <div className={pageClass}>
        <Alert
          type="info"
          showIcon
          style={{ borderRadius: 8, maxWidth: 520, width: "100%" }}
          message={`La table de ${table} n'est pas dans ton parcours`}
          description={`Pour ${course.classeLabel}, concentre-toi d'abord sur les tables proposées dans le catalogue Calculy.`}
          action={
            <Button type="primary" onClick={() => navigate(-1)}>
              Retour
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className={pageClass}>
      <FabriqueGameInner
        key={`${table}-${tier}-${annee}`}
        table={table}
        tier={tier}
        annee={annee}
        session={session}
        initialProgress={progress}
        onProgressUpdate={setProgress}
        onReturnToCatalog={() => void reload()}
      />
    </div>
  );
}
