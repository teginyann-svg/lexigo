import type { ReactNode } from "react";
import { FireOutlined, TrophyOutlined } from "@ant-design/icons";
import { Progress } from "antd";

export function PlayStatsProgressRow(props: {
  score: number;
  streak: number;
  idx: number;
  totalCards: number;
  /** Taille de la liste complète ; si `totalCards` est plus petit (ex. « Refaire les erreurs »), la barre avance sur ce total. */
  listEntryCount?: number;
  scoreAnimKey: number;
  streakAnimKey: number;
}) {
  const { score, streak, idx, totalCards, listEntryCount, scoreAnimKey, streakAnimKey } = props;
  const progressDenominator =
    typeof listEntryCount === "number" && listEntryCount > 0 && totalCards < listEntryCount
      ? listEntryCount
      : totalCards;
  const pct = Math.round(((idx + 1) / Math.max(1, progressDenominator)) * 100);

  const scoreColor = "#323338";
  const streakMuted = "#676879";
  const streakColor =
    streak >= 3 ? "#ff7a45" : streak > 0 ? "#fdab3d" : streakMuted;

  const statSpan = (key: string, animClass: string | undefined, color: string, children: ReactNode) => (
    <span
      key={key}
      className={animClass}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        margin: 0,
        fontSize: 14,
        lineHeight: 1.2,
        color,
      }}
    >
      {children}
    </span>
  );

  return (
    <div className="lexigo-play-defi-stats-row">
      <div className="lexigo-play-defi-stats-inner">
        {statSpan(
          `score-${scoreAnimKey}`,
          scoreAnimKey > 0 ? "lexigo-pop" : undefined,
          scoreColor,
          <>
            <TrophyOutlined style={{ color: "#faad14", fontSize: 15 }} aria-hidden />
            Score : {score}
          </>,
        )}
        {statSpan(
          `streak-${streakAnimKey}`,
          streakAnimKey > 0 && streak > 0 ? "lexigo-pop" : undefined,
          streakColor,
          <>
            <FireOutlined style={{ fontSize: 15 }} aria-hidden />
            Série ×{streak}
          </>,
        )}
      </div>
      <div className="lexigo-play-defi-progress-wrap">
        <Progress
          percent={pct}
          showInfo={false}
          size="small"
          strokeColor="#2b7fff"
          trailColor="rgba(43, 127, 255, 0.22)"
        />
      </div>
    </div>
  );
}
