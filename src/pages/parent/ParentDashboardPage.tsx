import { Button, Card, Empty, Typography } from "antd";
import { Link } from "react-router-dom";
import React from "react";
import { fetchMyChildren, type ChildSummary } from "../../api/me";
import { fetchParentDashboard, type ChildDashboardSummary } from "../../api/dashboard";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { PARENT_CHILDREN_NEW_PATH, PARENT_CHILDREN_PATH } from "../../routes/appPaths";
import { ChildDashboardCard } from "./ChildDashboardCard";
import { ParentBillingSection } from "./ParentBillingSection";

export function ParentDashboardPage() {
  const { user, profile, session, refreshProfile } = useParentAuth();
  const [children, setChildren] = React.useState<ChildSummary[] | null>(null);
  const [dashboard, setDashboard] = React.useState<ChildDashboardSummary[] | null>(null);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!session) return;
    void (async () => {
      try {
        const [childrenData, dashboardData] = await Promise.all([
          fetchMyChildren(session),
          fetchParentDashboard(session),
        ]);
        setChildren(childrenData);
        setDashboard(dashboardData.children);
        setLoadError(null);
      } catch (e) {
        setLoadError(e instanceof Error ? e.message : String(e));
        setChildren([]);
        setDashboard([]);
      }
    })();
  }, [session]);

  const dashboardByChildId = React.useMemo(() => {
    const map = new Map<string, ChildDashboardSummary>();
    for (const row of dashboard ?? []) {
      map.set(row.childId, row);
    }
    return map;
  }, [dashboard]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <section>
        <Typography.Title level={2} style={{ margin: 0 }}>
          Bonjour
        </Typography.Title>
        <Typography.Text type="secondary">
          {user?.email ?? "Parent"}
        </Typography.Text>
      </section>

      {profile ? (
        <ParentBillingSection
          session={session}
          profile={profile}
          onProfileChange={() => void refreshProfile()}
        />
      ) : null}

      <Card
        title="Révisions des enfants"
        style={{ borderRadius: 10 }}
        extra={
          <Link to={PARENT_CHILDREN_PATH}>
            <Button type="link" style={{ padding: 0 }}>
              Gérer les profils
            </Button>
          </Link>
        }
      >
        {loadError ? (
          <Typography.Text type="danger">{loadError}</Typography.Text>
        ) : children === null || dashboard === null ? (
          <Empty description="Chargement…" />
        ) : children.length === 0 ? (
          <Empty description="Aucun enfant">
            <Link to={PARENT_CHILDREN_NEW_PATH}>
              <Button type="primary">Ajouter un enfant</Button>
            </Link>
          </Empty>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {children.map((c) => {
              const summary = dashboardByChildId.get(c.id);
              if (!summary) {
                return (
                  <Typography.Text key={c.id} type="secondary">
                    {c.display_name} — données indisponibles
                  </Typography.Text>
                );
              }
              return <ChildDashboardCard key={c.id} summary={summary} />;
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
