import { useEffect } from "react";
import { SWIPE_BRAIN_NO_IMG } from "./swipeAssets";

type SwipeUnknownRevealProps = {
  onAdvance: () => void;
  penalty: number;
};

export function SwipeUnknownReveal({ onAdvance, penalty }: SwipeUnknownRevealProps) {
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
      className="lexigo-play-swipe-unknown-reveal"
      role="button"
      tabIndex={0}
      aria-label="Mauvaise réponse. Appuyer pour continuer."
      onClick={onAdvance}
    >
      <div className="lexigo-play-swipe-unknown-brain-wrap">
        <img
          src={SWIPE_BRAIN_NO_IMG}
          alt=""
          className="lexigo-play-swipe-unknown-brain"
          aria-hidden
        />
        <div className="lexigo-play-swipe-unknown-point" aria-hidden>
          {`− ${Math.max(1, penalty)} XP`}
        </div>
      </div>
    </div>
  );
}
