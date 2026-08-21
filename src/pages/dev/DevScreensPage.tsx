import { Link } from "react-router-dom";
import { Alert, Card, List, Typography } from "antd";
import { isHashRouterBuild } from "../../appMode";
import { devExternalHref, devRouteLabel } from "../../dev/devNav";
import { getDevScreenSections } from "../../dev/devScreenRoutes";

export function DevScreensPage() {
  const sections = getDevScreenSections();
  const hashMode = isHashRouterBuild();

  return (
    <div className="lexigo-dev-screens">
      <Typography.Title level={2} style={{ marginTop: 0 }}>
        Écrans (dev)
      </Typography.Title>
      <Typography.Paragraph type="secondary">
        Index local uniquement — non disponible en production. Certaines pages exigent une connexion
        parent, un PIN enfant réel ou un abonnement actif.
      </Typography.Paragraph>
      {hashMode ? (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16, borderRadius: 8 }}
          message="Mode hash (#/…)"
          description="Les liens « Nouvel onglet » incluent le fragment #. Utilise « Ouvrir » pour la navigation in-app."
        />
      ) : null}
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 20, borderRadius: 8 }}
        message="API locale"
        description="Lance npm run server:dev pour les listes, la progression Calculy et l’auth. Cours démo : 9ème · Math ou Allemand."
      />
      {sections.map((section) => (
        <Card
          key={section.title}
          title={section.title}
          bordered={false}
          style={{ marginBottom: 16, borderRadius: 10 }}
          styles={{ body: { padding: "12px 20px 16px" } }}
        >
          <List
            size="small"
            dataSource={section.links}
            renderItem={(item) => {
              const pathLabel = item.pathLabel ?? devRouteLabel(item.to);
              return (
                <List.Item
                  actions={[
                    <Link key="open" to={item.to}>
                      Ouvrir
                    </Link>,
                    <a
                      key="tab"
                      href={devExternalHref(item.to)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Nouvel onglet
                    </a>,
                  ]}
                >
                  <List.Item.Meta
                    title={item.label}
                    description={
                      <>
                        <Typography.Text code style={{ fontSize: 12 }}>
                          {pathLabel}
                        </Typography.Text>
                        {item.note ? (
                          <Typography.Paragraph
                            type="secondary"
                            style={{ margin: "4px 0 0", fontSize: 12 }}
                          >
                            {item.note}
                          </Typography.Paragraph>
                        ) : null}
                      </>
                    }
                  />
                </List.Item>
              );
            }}
          />
        </Card>
      ))}
    </div>
  );
}
