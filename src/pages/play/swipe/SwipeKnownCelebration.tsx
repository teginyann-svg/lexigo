import { useEffect } from "react";
import { SWIPE_BRAIN_YES_IMG, SWIPE_STAR_BURST_IMG } from "./swipeAssets";

type SwipeKnownCelebrationProps = {
  onAdvance: () => void;
  xpGain: number;
};

export function SwipeKnownCelebration({ onAdvance, xpGain }: SwipeKnownCelebrationProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onAdvance();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onAdvance]);

  return (
    <div
      className="lexigo-play-swipe-known-celebration"
      role="button"
      tabIndex={0}
      aria-label="Bonne réponse. Appuyer pour continuer."
      onClick={onAdvance}
    >
      <div className="lexigo-play-swipe-known-brain-wrap">
        <img
          src={SWIPE_STAR_BURST_IMG}
          alt=""
          className="lexigo-play-swipe-known-star"
          aria-hidden
        />
        <img
          src={SWIPE_BRAIN_YES_IMG}
          alt=""
          className="lexigo-play-swipe-known-brain"
          aria-hidden
        />
        <div className="lexigo-play-swipe-known-point" aria-hidden>
          {`+ ${Math.max(1, xpGain)} XP`}
        </div>
      </div>
    </div>
  );
}
