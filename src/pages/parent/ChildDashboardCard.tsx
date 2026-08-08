import { Tag, Typography } from "antd";
import type { ChildDashboardSummary } from "../../api/dashboard";
import { getGameCategoryLabel, vocabGameByKey } from "../../gameCatalog";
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
  if (modes.includes("swipe")) {
    const game = vocabGameByKey("swipe");
    labels.push(game ? `${game.label} · ${getGameCategoryLabel(game.category)}` : "Swipe");
  }
  if (modes.includes("defi")) {
    const game = vocabGameByKey("defi");
    labels.push(game ? `${game.label} · ${getGameCategoryLabel(game.category)}` : "WordChest");
  }
  return labels.join(" · ");
}

export function ChildDashboardCard({ summary }: Props) {
  const { displayName, harmosYear, isActive, revisedThisWeek, calculy } = summary;
  const hasVocab = summary.lists.length > 0;
  const hasCalculy = calculy.games.length > 0;
  const hasAnyActivity = hasVocab || hasCalculy;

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
          {revisedThisWeek ? "Actif cette semaine" : "Pas d'activité cette semaine"}
        </Tag>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
        <Typography.Text type="secondary" style={{ fontSize: 13 }}>
          {summary.listsPlayedCount} liste{summary.listsPlayedCount > 1 ? "s" : ""} Lexigo jouée
          {summary.listsPlayedCount > 1 ? "s" : ""}
        </Typography.Text>
        {hasCalculy ? (
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            {calculy.games.length} activité{calculy.games.length > 1 ? "s" : ""} Calculy
          </Typography.Text>
        ) : null}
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

      {hasCalculy ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Typography.Text type="secondary" style={{ fontSize: 12, fontWeight: 600 }}>
            Maths (Calculy)
          </Typography.Text>
          {calculy.games.map((game) => (
            <div
              key={game.gameId}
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
                  {game.label}
                </Typography.Text>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {game.detail} · {formatLastActivity(game.updatedAt)}
                </Typography.Text>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {hasVocab ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Typography.Text type="secondary" style={{ fontSize: 12, fontWeight: 600 }}>
            Lexigo (vocabulaire)
          </Typography.Text>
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
                  WordChest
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
      ) : null}

      {!hasAnyActivity ? (
        <Typography.Text type="secondary" style={{ fontSize: 13 }}>
          Aucune activité enregistrée — vocabulaire via <strong>Je suis un(e) élève</strong>, Calculy
          via l&apos;accueil Skolia (Cours → Math → Calculy, même année que l&apos;enfant).
        </Typography.Text>
      ) : null}
    </div>
  );
}
