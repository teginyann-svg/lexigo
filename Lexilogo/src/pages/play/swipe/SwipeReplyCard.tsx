import { useEffect } from "react";
import { ArrowRightOutlined } from "@ant-design/icons";

type SwipeReplyCardProps = {
  brainSrc: string;
  brainClassName?: string;
  word: string;
  answer: string;
  onAdvance: () => void;
};

export function SwipeReplyCard({
  brainSrc,
  brainClassName = "lexigo-play-swipe-unknown-answer-brain",
  word,
  answer,
  onAdvance,
}: SwipeReplyCardProps) {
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
      className="lexigo-play-swipe-unknown-answer"
      role="button"
      tabIndex={0}
      aria-label="Question suivante"
      onClick={onAdvance}
    >
      <img src={brainSrc} alt="" className={brainClassName} aria-hidden />
      <div className="lexigo-play-swipe-unknown-answer-card">
        <p className="lexigo-play-swipe-unknown-answer-word">{word || "—"}</p>
        <p className="lexigo-play-swipe-unknown-answer-translation">{answer || "—"}</p>
      </div>
      <button
        type="button"
        className="lexigo-play-swipe-unknown-answer-next"
        aria-label="Question suivante"
        onClick={(e) => {
          e.stopPropagation();
          onAdvance();
        }}
      >
        <ArrowRightOutlined />
      </button>
    </div>
  );
}
