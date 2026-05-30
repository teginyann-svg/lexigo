import React from "react";
import { Link, useParams } from "react-router-dom";
import { Button, Card, Empty, Modal, Spin, Tag, Typography } from "antd";
import { fetchChildPlayListsWithChildToken } from "../../api/child";
import { useChildSession } from "../../auth/ChildSessionContext";
import type { PlayListSummary } from "../../api/catalog";
import { formatHarmosYear } from "../parent/childConstants";
import { CHILD_SELECT_PATH } from "../../routes/appPaths";
import { usePlayAccess } from "../../hooks/usePlayAccess";
import { PlayPaywallScreen } from "../play/PlayPaywallScreen";

export function ChildPlayCatalogPage() {
  const { childId } = useParams<{ childId: string }>();
  const { session } = useChildSession();
  const { loading: accessLoading, canPlay } = usePlayAccess();
  const [lists, setLists] = React.useState<PlayListSummary[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [pickList, setPickList] = React.useState<PlayListSummary | null>(null);

  React.useEffect(() => {
    if (!childId || !session?.childSessionToken || session.childId !== childId) return;
    if (!canPlay) return;
    void (async () => {
      try {
        setLists(await fetchChildPlayListsWithChildToken(session.childSessionToken, childId));
        setError(null);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (msg.includes("403")) {
          setError("PLAY_FORBIDDEN");
        } else {
          setError(msg);
        }
        setLists([]);
      }
    })();
  }, [childId, session, canPlay]);

  if (!childId || !session) {
    return (
      <Typography.Text type="secondary">
        <Link to={CHILD_SELECT_PATH}>Choisir un enfant</Link>
      </Typography.Text>
    );
  }

  if (accessLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: 32 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!canPlay || error === "PLAY_FORBIDDEN") {
    return <PlayPaywallScreen variant="child" />;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <section>
        <Typography.Title level={2} style={{ margin: 0 }}>
          Bonjour {session.displayName} !
        </Typography.Title>
        <Typography.Text type="secondary">Choisis un vocabulaire à réviser.</Typography.Text>
      </section>

      {error ? (
        <Typography.Text type="danger">{error}</Typography.Text>
      ) : lists === null ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 32 }}>
          <Spin size="large" />
        </div>
      ) : lists.length === 0 ? (
        <Empty description="Aucune liste pour ton niveau. Demande à ton parent de vérifier l’admin." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {lists.map((list) => (
            <Card
              key={list.id}
              style={{ borderRadius: 10, cursor: "pointer" }}
              onClick={() => setPickList(list)}
              hoverable
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <Typography.Text strong style={{ fontSize: 16 }}>
                  {list.title || "Sans titre"}
                </Typography.Text>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  <Tag>{list.subject}</Tag>
                  {list.annee ? <Tag>{formatHarmosYear(Number(list.annee))}</Tag> : null}
                  <Tag>
                    {list.entryCount} mot{list.entryCount > 1 ? "s" : ""}
                  </Tag>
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

      <Modal
        title={pickList?.title ?? "Choisir un mode"}
        open={Boolean(pickList)}
        onCancel={() => setPickList(null)}
        footer={null}
        destroyOnClose
      >
        {pickList ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Link to={`/defi/${encodeURIComponent(pickList.id)}`} onClick={() => setPickList(null)}>
              <Button type="primary" block size="large">
                Défi
              </Button>
            </Link>
            <Link to={`/swipe/${encodeURIComponent(pickList.id)}`} onClick={() => setPickList(null)}>
              <Button block size="large">
                Swipe
              </Button>
            </Link>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
