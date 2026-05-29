import { pctOrZero } from "./swipeMetrics";

/**
 * Barre de progression globale dans la liste (Figma « Completion bar », node 16792:738).
 * `progressWords` / `totalWords` = position dans l'ensemble des mots jouables de la liste.
 */
type SwipeCompletionBarProps = {
  progressWords: number;
  totalWords: number;
};

export function SwipeCompletionBar({ progressWords, totalWords }: SwipeCompletionBarProps) {
  const pct = pctOrZero(progressWords, totalWords);

  return (
    <div
      className="lexigo-play-swipe-completion-bar"
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Progression dans la liste : ${progressWords} sur ${totalWords} mots (${pct}%)`}
    >
      <div className="lexigo-play-swipe-completion-bar-track" />
      <div
        className="lexigo-play-swipe-completion-bar-fill"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
