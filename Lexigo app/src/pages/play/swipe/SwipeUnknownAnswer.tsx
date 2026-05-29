import { SWIPE_BRAIN_REPLY_IMG } from "./swipeAssets";
import { SwipeReplyCard } from "./SwipeReplyCard";

type SwipeUnknownAnswerProps = {
  word: string;
  answer: string;
  onAdvance: () => void;
};

export function SwipeUnknownAnswer({ word, answer, onAdvance }: SwipeUnknownAnswerProps) {
  return (
    <SwipeReplyCard
      brainSrc={SWIPE_BRAIN_REPLY_IMG}
      word={word}
      answer={answer}
      onAdvance={onAdvance}
    />
  );
}
