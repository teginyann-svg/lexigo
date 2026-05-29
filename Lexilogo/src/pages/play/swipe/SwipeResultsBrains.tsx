import { SWIPE_BRAIN_NO_IMG, SWIPE_BRAIN_YES_IMG } from "./swipeAssets";

export type SwipeResultsBrainsBadgeFormat = "multiplier" | "signed";

type SwipeResultsBrainsProps = {
  knownCount: number;
  unknownCount: number;
  badgeFormat?: SwipeResultsBrainsBadgeFormat;
};

function formatBadge(format: SwipeResultsBrainsBadgeFormat, kind: "known" | "unknown", count: number): string {
  if (format === "signed") {
    return kind === "unknown" ? `- ${count}` : `+ ${count}`;
  }
  return `${count}X`;
}

export function SwipeResultsBrains({
  knownCount,
  unknownCount,
  badgeFormat = "multiplier",
}: SwipeResultsBrainsProps) {
  const brainsClassName =
    badgeFormat === "signed"
      ? "lexigo-play-swipe-results-brains lexigo-play-swipe-results-brains--signed"
      : "lexigo-play-swipe-results-brains";

  return (
    <div className={brainsClassName}>
      <div className="lexigo-play-swipe-results-brain-col">
        <div
          className={`lexigo-play-swipe-results-point lexigo-play-swipe-results-point--unknown${
            unknownCount === 0 ? " lexigo-play-swipe-results-point--hidden" : ""
          }`}
          aria-hidden={unknownCount === 0 || undefined}
        >
          {formatBadge(badgeFormat, "unknown", unknownCount)}
        </div>
        <img
          src={SWIPE_BRAIN_NO_IMG}
          alt=""
          className={`lexigo-play-swipe-results-brain${
            unknownCount === 0 ? " lexigo-play-swipe-results-brain--muted" : ""
          }`}
          aria-hidden
        />
      </div>
      <div className="lexigo-play-swipe-results-brain-col">
        <div
          className={`lexigo-play-swipe-results-point lexigo-play-swipe-results-point--known${
            knownCount === 0 ? " lexigo-play-swipe-results-point--hidden" : ""
          }`}
          aria-hidden={knownCount === 0 || undefined}
        >
          {formatBadge(badgeFormat, "known", knownCount)}
        </div>
        <img
          src={SWIPE_BRAIN_YES_IMG}
          alt=""
          className={`lexigo-play-swipe-results-brain${
            knownCount === 0 ? " lexigo-play-swipe-results-brain--muted" : ""
          }`}
          aria-hidden
        />
      </div>
    </div>
  );
}
