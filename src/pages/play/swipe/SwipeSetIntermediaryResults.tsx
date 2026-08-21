import { Button } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import { PlayPrimaryButton } from "../playShared";
import { PlaySwipeExitButton } from "./PlaySwipeExitButton";
import { SwipeResultsBrains } from "./SwipeResultsBrains";
import { pctOrZero } from "./swipeMetrics";

type SwipeSetIntermediaryResultsProps = {
  setWordCount: number;
  firstAttemptKnown: number;
  firstAttemptSeen: number;
  upcomingSetSize: number;
  onContinue: () => void;
  onRestartSet: () => void;
  onEndSession: () => void;
  onQuit: () => void;
};

/** Écran « résultats du set » entre deux sets — Figma BassBird 16808:913. */
export function SwipeSetIntermediaryResults({
  setWordCount,
  firstAttemptKnown,
  firstAttemptSeen,
  upcomingSetSize,
  onContinue,
  onRestartSet,
  onEndSession,
  onQuit,
}: SwipeSetIntermediaryResultsProps) {
  const missedCount = Math.max(0, firstAttemptSeen - firstAttemptKnown);
  const retentionPct = pctOrZero(firstAttemptKnown, firstAttemptSeen);
  const hasMoreWords = upcomingSetSize > 0;

  return (
    <div className="lexigo-play-swipe-intermediary">
      <div className="lexigo-play-swipe-intermediary-header">
        <h2 className="lexigo-play-swipe-intermediary-title">
          Résultats du set : {setWordCount} mot{setWordCount === 1 ? "" : "s"} vu
          {setWordCount === 1 ? "" : "s"} !
        </h2>
        {firstAttemptSeen > 0 ? (
          <p className="lexigo-play-swipe-intermediary-retention">
            <span className="lexigo-play-swipe-intermediary-retention-pct">{retentionPct}%</span>
            <span className="lexigo-play-swipe-intermediary-retention-sub">
              {" "}
              ({firstAttemptKnown}/{firstAttemptSeen})
            </span>
          </p>
        ) : null}
      </div>

      <SwipeResultsBrains
        knownCount={firstAttemptKnown}
        unknownCount={missedCount}
        badgeFormat="signed"
      />

      <p className="lexigo-play-swipe-intermediary-hint">
        {hasMoreWords ? (
          <>
            Recommencer ce set ou enchaîner les{" "}
            <strong>
              {upcomingSetSize} mot{upcomingSetSize === 1 ? "" : "s"} suivant
              {upcomingSetSize === 1 ? "" : "s"}
            </strong>
          </>
        ) : (
          "Tu as terminé toute la liste. Tu peux rejouer ce set."
        )}
      </p>

      <div className="lexigo-play-swipe-intermediary-actions">
        {hasMoreWords ? (
          <PlayPrimaryButton size="middle" autoFocus onClick={onContinue}>
            Set suivant ({upcomingSetSize} mot{upcomingSetSize === 1 ? "" : "s"})
          </PlayPrimaryButton>
        ) : (
          <PlayPrimaryButton size="middle" autoFocus onClick={onEndSession}>
            Voir les résultats
          </PlayPrimaryButton>
        )}
        <Button size="middle" icon={<ReloadOutlined />} onClick={onRestartSet}>
          Recommencer ce set
        </Button>
      </div>

      <div className="lexigo-play-swipe-intermediary-exit">
        <PlaySwipeExitButton onClick={onQuit} />
      </div>
    </div>
  );
}
