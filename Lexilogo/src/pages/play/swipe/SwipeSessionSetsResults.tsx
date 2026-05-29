import { Typography } from "antd";
import { CheckOutlined, CloseOutlined } from "@ant-design/icons";
import type { SwipeSetResult } from "./swipeSetResults";

type SwipeSessionSetsResultsProps = {
  sets: readonly SwipeSetResult[];
  onRetryAllMissed: () => void;
};

export function SwipeSessionSetsResults({ sets, onRetryAllMissed }: SwipeSessionSetsResultsProps) {
  if (sets.length === 0) return null;

  const totalMissed = sets.reduce((n, s) => n + s.missedCount, 0);
  const totalKnown = sets.reduce((n, s) => n + s.knownCount, 0);

  return (
    <div className="lexigo-play-swipe-set-results">
      <Typography.Text strong className="lexigo-play-swipe-set-results-heading">
        Résultats par set
      </Typography.Text>
      <ul className="lexigo-play-swipe-set-results-list">
        {sets.map((set) => (
          <li key={set.setNumber} className="lexigo-play-swipe-set-results-row">
            <span className="lexigo-play-swipe-set-results-label">Set {set.setNumber}</span>
            <span className="lexigo-play-swipe-set-results-counts">
              <span className="lexigo-play-swipe-set-results-known">
                <CheckOutlined aria-hidden />
                {set.knownCount}
              </span>
              <span className="lexigo-play-swipe-set-results-missed">
                <CloseOutlined aria-hidden />
                {set.missedCount}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <Typography.Text type="secondary" className="lexigo-play-swipe-set-results-total">
        Total : {totalKnown} réussi{totalKnown === 1 ? "" : "s"}, {totalMissed} raté
        {totalMissed === 1 ? "" : "s"}
      </Typography.Text>
      {totalMissed > 0 ? (
        <button
          type="button"
          className="lexigo-play-swipe-set-results-retry"
          onClick={onRetryAllMissed}
        >
          Retenter les {totalMissed} mot{totalMissed === 1 ? "" : "s"} manqué
          {totalMissed === 1 ? "" : "s"}
        </button>
      ) : null}
    </div>
  );
}
