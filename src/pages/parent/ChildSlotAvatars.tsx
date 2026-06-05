import { Avatar } from "antd";
import { UserOutlined } from "@ant-design/icons";
import type { ChildSummary } from "../../api/me";
import { MAX_ACTIVE_CHILDREN } from "./childConstants";

const SLOT_COLORS = ["#1668DC", "#00C875", "#579BFC"] as const;

type Props = {
  children: ChildSummary[] | null;
};

export function ChildSlotAvatars({ children }: Props) {
  return (
    <div
      className="lexigo-child-slot-avatars"
      style={{ display: "flex", alignItems: "center", gap: 8 }}
      aria-label="Emplacements profils enfants"
    >
      {Array.from({ length: MAX_ACTIVE_CHILDREN }, (_, index) => {
        const child = children?.[index];
        const filled = Boolean(child);

        return (
          <Avatar
            key={index}
            size={40}
            icon={!filled ? <UserOutlined /> : undefined}
            alt={child?.display_name}
            style={{
              backgroundColor: filled ? SLOT_COLORS[index] : "#E6E9EF",
              color: filled ? "#FFFFFF" : "#676879",
              border: filled ? "none" : "1px dashed #C3C6D4",
              filter: filled ? undefined : "grayscale(1)",
              opacity: filled ? 1 : 0.7,
              flexShrink: 0,
            }}
          >
            {filled ? child!.display_name.charAt(0).toUpperCase() : null}
          </Avatar>
        );
      })}
    </div>
  );
}
