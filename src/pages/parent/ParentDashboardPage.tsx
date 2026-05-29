import { Button, Card, Empty, Typography } from "antd";
import { Link } from "react-router-dom";
import React from "react";
import { fetchMyChildren, type ChildSummary } from "../../api/me";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { PARENT_CHILDREN_NEW_PATH, PARENT_CHILDREN_PATH } from "../../routes/appPaths";
import { formatHarmosYear } from "./childConstants";

export function ParentDashboardPage() {
  const { user, profile, session } = useParentAuth();
  const [children, setChildren] = React.useState<ChildSummary[] | null>(null);
  const [childrenError, setChildrenError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!session) return;
    void (async () => {
      try {
        setChildren(await fetchMyChildren(session));
        setChildrenError(null);
      } catch (e) {
        setChildrenError(e instanceof Error ? e.message : String(e));
        setChildren([]);
      }
    })();
  }, [session]);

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

      <Card title="Tableau de bord" style={{ borderRadius: 10 }}>
        {profile ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Typography.Text>
              Statut abonnement : <strong>{profile.subscription_status}</strong>
            </Typography.Text>
            <Typography.Text type="secondary">
              Prochaines étapes : ajouter un enfant (PIN), choisir des listes du catalogue, lancer une révision.
            </Typography.Text>
          </div>
        ) : (
          <Empty description="Profil en cours de chargement…" />
        )}
      </Card>

      <Card
        title="Enfants"
        style={{ borderRadius: 10 }}
        extra={
          <Link to={PARENT_CHILDREN_PATH}>
            <Button type="link" style={{ padding: 0 }}>
              Voir tout
            </Button>
          </Link>
        }
      >
        {childrenError ? (
          <Typography.Text type="danger">{childrenError}</Typography.Text>
        ) : children === null ? (
          <Empty description="Chargement…" />
        ) : children.length === 0 ? (
          <Empty description="Aucun enfant">
            <Link to={PARENT_CHILDREN_NEW_PATH}>
              <Button type="primary">Ajouter un enfant</Button>
            </Link>
          </Empty>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            {children.map((c) => (
              <li key={c.id}>
                {c.display_name} · {formatHarmosYear(c.harmos_year)}
                {!c.is_active ? " (inactif)" : ""}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
