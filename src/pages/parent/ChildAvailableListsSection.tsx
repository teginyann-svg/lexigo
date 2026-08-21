import React from "react";
import { Link } from "react-router-dom";
import { Card, Empty, Tag, Typography } from "antd";
import { fetchChildAvailableLists, type PlayListSummary } from "../../api/catalog";
import type { Session } from "@supabase/supabase-js";
import { formatHarmosYear } from "./childConstants";
import { formatSchoolYearLabel, parseSchoolYears } from "../../schoolYears";

type Props = {
  session: Session | null;
  childId: string;
  displayName: string;
  harmosYear: number;
  compact?: boolean;
};

export function ChildAvailableListsSection({
  session,
  childId,
  displayName,
  harmosYear,
  compact = false,
}: Props) {
  const [lists, setLists] = React.useState<PlayListSummary[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!session) return;
    void (async () => {
      try {
        const data = await fetchChildAvailableLists(session, childId);
        setLists(data.lists);
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        setLists([]);
      }
    })();
  }, [session, childId]);

  if (error) {
    return <Typography.Text type="danger">{error}</Typography.Text>;
  }

  if (lists === null) {
    return (
      <Typography.Text type="secondary" style={{ fontSize: 13 }}>
        Catalogue…
      </Typography.Text>
    );
  }

  if (compact) {
    return (
      <Typography.Text type="secondary" style={{ fontSize: 13 }}>
        {lists.length === 0
          ? `Aucune liste publiée pour ${formatHarmosYear(harmosYear)}`
          : `${lists.length} liste${lists.length > 1 ? "s" : ""} disponible${lists.length > 1 ? "s" : ""} (l’enfant choisit à la révision)`}
      </Typography.Text>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Typography.Text type="secondary" style={{ fontSize: 13 }}>
        {lists.length === 0
          ? `Aucune liste publiée pour ${displayName} (${formatHarmosYear(harmosYear)}). Publie des listes dans l’admin avec la bonne année et matière.`
          : `${lists.length} liste${lists.length > 1 ? "s" : ""} — ${displayName} choisira quoi réviser après son PIN.`}
      </Typography.Text>

      {lists.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {lists.map((list) => (
            <Card key={list.id} size="small" style={{ borderRadius: 8 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <Typography.Text strong>{list.title || "Sans titre"}</Typography.Text>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  <Tag>{list.subject}</Tag>
                  {(parseSchoolYears(list.annee).length > 0
                    ? parseSchoolYears(list.annee)
                    : [String(harmosYear)]
                  ).map((year) => (
                    <Tag key={year}>{formatSchoolYearLabel(year)}</Tag>
                  ))}
                  <Tag>{list.entryCount} mot{list.entryCount > 1 ? "s" : ""}</Tag>
                </div>
                {list.description ? (
                  <Typography.Text type="secondary" style={{ fontSize: 13 }}>
                    {list.description}
                  </Typography.Text>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
        <Link to="/admin">Administration listes</Link> — publier et renseigner année / matière
      </Typography.Text>
    </div>
  );
}
