import { swipeBrainTierLabel } from "./swipeBrainTiers";

/**
 * Jauge verticale (« brain-state ») — 7 paliers d’évaluation, dégradé vert → rouge.
 * Seul le libellé du palier actif s’affiche, aligné sur la flèche.
 */
type SwipeBrainStateProps = {
  precisionPct: number;
};

export function SwipeBrainState({ precisionPct }: SwipeBrainStateProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(precisionPct)));
  const arrowTopPct = 100 - clamped;
  const activeLabel = swipeBrainTierLabel(clamped);

  return (
    <div
      className="lexigo-play-swipe-brain-state"
      role="img"
      aria-label={`${activeLabel} — précision globale ${clamped} %`}
    >
      <div className="lexigo-play-swipe-brain-state-bar">
        <div className="lexigo-play-swipe-brain-state-bar-fill" />
        <div className="lexigo-play-swipe-brain-state-bar-glass" aria-hidden />
      </div>
      <div
        className="lexigo-play-swipe-brain-state-marker"
        style={{ top: `calc(${arrowTopPct}% - 12px)` }}
      >
        <svg
          className="lexigo-play-swipe-brain-state-arrow-icon"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          aria-hidden
        >
          <polygon points="3,12 21,3 21,21" fill="#cf1322" />
        </svg>
        <span className="lexigo-play-swipe-brain-state-bubble" aria-hidden>
          <span className="lexigo-play-swipe-brain-state-label">{activeLabel}</span>
        </span>
      </div>
    </div>
  );
}
