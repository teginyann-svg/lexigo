import { Flex, Typography } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import type { VocabEntry } from "../../../api/types";
import type { SwipePassRecapItem } from "./useSwipeSession";
import { PlayPrimaryButton } from "../playShared";
import { SWIPE_BRAIN_NO_IMG, SWIPE_LOGO_IMG } from "./swipeAssets";

/**
 * Écran montré entre deux passes quand le joueur a raté ≥ 1 mot dans le pass courant.
 * On affiche uniquement les mots ratés (source + traduction) et on propose un retry sur ces mots.
 */
export function SwipePassRecap(props: {
  items: SwipePassRecapItem[];
  entryById: Map<string, VocabEntry>;
  onRetry: () => void;
}) {
  const { items, entryById, onRetry } = props;
  const missCount = items.length;

  return (
    <div className="lexigo-play-swipe-batch-recap">
      <img
        src={SWIPE_LOGO_IMG}
        alt="Swipe"
        className="lexigo-play-swipe-logo lexigo-play-swipe-logo--recap"
      />
      <div className="lexigo-play-swipe-batch-recap-mascot" aria-hidden>
        <img src={SWIPE_BRAIN_NO_IMG} alt="" className="lexigo-play-swipe-batch-recap-brain" />
      </div>

      <Typography.Title
        level={4}
        style={{
          margin: 0,
          textAlign: "center",
          fontFamily:
            "\"Inter\", system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
          color: "#323338",
        }}
      >
        {missCount === 1 ? "1 mot raté" : `${missCount} mots ratés`}
      </Typography.Title>
      <Typography.Text type="secondary" style={{ display: "block", textAlign: "center" }}>
        Avant de continuer, repasse sur {missCount === 1 ? "ce mot" : "ces mots"}.
      </Typography.Text>

      <div className="lexigo-play-swipe-batch-recap-panel">
        <ul className="lexigo-play-swipe-batch-recap-list">
          {items.map((item, i) => {
            const entry = entryById.get(item.entryId);
            const source = String(entry?.source ?? "").trim() || "—";
            const translation = String(entry?.translation ?? "").trim() || "—";
            return (
              <li key={`${item.entryId}-${i}`} className="lexigo-play-swipe-batch-recap-row">
                <span className="lexigo-play-swipe-batch-recap-source">{source}</span>
                <span className="lexigo-play-swipe-batch-recap-eq" aria-hidden>
                  {" = "}
                </span>
                <span className="lexigo-play-swipe-batch-recap-translation">{translation}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <Flex justify="center" style={{ marginTop: 8 }}>
        <PlayPrimaryButton
          size="large"
          autoFocus
          icon={<ReloadOutlined />}
          onClick={onRetry}
        >
          {missCount === 1 ? "Retenter ce mot" : `Retenter ces ${missCount} mots`}
        </PlayPrimaryButton>
      </Flex>
    </div>
  );
}
