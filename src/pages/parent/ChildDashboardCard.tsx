import { Tag, Typography } from "antd";
import type { ChildDashboardSummary } from "../../api/dashboard";
import { formatHarmosYear } from "./childConstants";
import { retentionColor } from "../play/swipe/swipeMetrics";

type Props = {
  summary: ChildDashboardSummary;
};

function formatLastActivity(iso: string | null): string {
  if (!iso) return "Jamais";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";

  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  if (diffDays <= 0) return "Aujourd'hui";
  if (diffDays === 1) return "Hier";
  if (diffDays < 7) return `Il y a ${diffDays} jours`;

  return date.toLocaleDateString("fr-CH", {
    day: "numeric",
    month: "short",
  });
}

function modeLabel(modes: ("swipe" | "defi")[]): string {
  const labels: string[] = [];
  if (modes.includes("swipe")) labels.push("Swipe");
  if (modes.includes("defi")) labels.push("Défi");
  return labels.join(" · ");
}

export function ChildDashboardCard({ summary }: Props) {
  const { displayName, harmosYear, isActive, revisedThisWeek } = summary;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 12,
        padding: 16,
        borderRadius: 8,
        border: "1px solid #E6E9EF",
        background: "#FFFFFF",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
        <Typography.Text strong style={{ fontSize: 16 }}>
          {displayName}
        </Typography.Text>
        <Typography.Text type="secondary">· {formatHarmosYear(harmosYear)}</Typography.Text>
        {!isActive ? <Tag>inactif</Tag> : null}
        <Tag color={revisedThisWeek ? "success" : "default"}>
          {revisedThisWeek ? "A révisé cette semaine" : "Pas de révision cette semaine"}
        </Tag>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
        <Typography.Text type="secondary" style={{ fontSize: 13 }}>
          {summary.listsPlayedCount} liste{summary.listsPlayedCount > 1 ? "s" : ""} jouée
          {summary.listsPlayedCount > 1 ? "s" : ""}
        </Typography.Text>
        <Typography.Text type="secondary" style={{ fontSize: 13 }}>
          {summary.availableListCount} disponible{summary.availableListCount > 1 ? "s" : ""}
        </Typography.Text>
        <Typography.Text type="secondary" style={{ fontSize: 13 }}>
          Dernière activité : {formatLastActivity(summary.lastActivityAt)}
        </Typography.Text>
        {summary.averageMasteryPct !== null ? (
          <Typography.Text style={{ fontSize: 13, color: retentionColor(summary.averageMasteryPct) }}>
            Maîtrise moyenne : {summary.averageMasteryPct} %
          </Typography.Text>
        ) : summary.listsPlayedCount > 0 ? (
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            Maîtrise : données Swipe en cours
          </Typography.Text>
        ) : null}
      </div>

      {summary.lists.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {summary.lists.slice(0, 5).map((list) => (
            <div
              key={list.listId}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: 8,
                padding: "8px 10px",
                borderRadius: 6,
                background: "#F6F7FB",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                <Typography.Text strong style={{ fontSize: 13 }}>
                  {list.title}
                </Typography.Text>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {list.subject ? `${list.subject} · ` : ""}
                  {modeLabel(list.playedModes)} · {formatLastActivity(list.updatedAt)}
                </Typography.Text>
              </div>
              {list.masteryPct !== null ? (
                <Typography.Text
                  style={{ fontSize: 13, fontWeight: 600, color: retentionColor(list.masteryPct) }}
                >
                  {list.masteryPct} %
                </Typography.Text>
              ) : (
                <Typography.Text type="secondary" style={{ fontSize: 13 }}>
                  Défi
                </Typography.Text>
              )}
            </div>
          ))}
          {summary.lists.length > 5 ? (
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              + {summary.lists.length - 5} autre{summary.lists.length - 5 > 1 ? "s" : ""} liste
              {summary.lists.length - 5 > 1 ? "s" : ""}
            </Typography.Text>
          ) : null}
        </div>
      ) : (
        <Typography.Text type="secondary" style={{ fontSize: 13 }}>
          Aucune révision enregistrée — l&apos;enfant peut commencer via{" "}
          <strong>Je suis un élève</strong>.
        </Typography.Text>
      )}
    </div>
  );
}
