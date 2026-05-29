import { SWIPE_BRAIN_SPORT_IMG } from "./swipeAssets";
import { SwipeReplyCard } from "./SwipeReplyCard";

type SwipeKnownReplyProps = {
  word: string;
  answer: string;
  onAdvance: () => void;
};

export function SwipeKnownReply({ word, answer, onAdvance }: SwipeKnownReplyProps) {
  return (
    <SwipeReplyCard
      brainSrc={SWIPE_BRAIN_SPORT_IMG}
      brainClassName="lexigo-play-swipe-known-reply-brain"
      word={word}
      answer={answer}
      onAdvance={onAdvance}
    />
  );
}
