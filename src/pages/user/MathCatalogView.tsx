import { Link } from "react-router-dom";
import { Alert, Breadcrumb, Button, Card, Spin, Tag, Typography } from "antd";
import { HomeOutlined, RocketOutlined } from "@ant-design/icons";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { FUSEE_LEVELS } from "../../math/fusee/fuseeLevels";
import { useFuseeProgressLoader } from "../../math/fusee/useFuseeSession";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import { PARENT_LOGIN_PATH } from "../../routes/appPaths";

export function MathCatalogView() {
  const selection = useUserCourseSelection();
  const { session } = useParentAuth();
  const annee = selection?.classe.key ?? "9";
  const { progress, loading } = useFuseeProgressLoader(annee, session);

  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ?? selection?.groupe.label;

  return (
    <div className="lexigo-math-catalog">
      <Breadcrumb
        className="lexigo-math-catalog-breadcrumb"
        items={[
          { title: <HomeOutlined /> },
          { title: selection?.classe.label },
          { title: groupeLabel },
          { title: selection?.matiere.label },
          { title: "Fusée Multiplication" },
        ]}
      />

      <div className="lexigo-math-catalog-header">
        <Typography.Title level={2} style={{ margin: 0 }}>
          Fusée Multiplication
        </Typography.Title>
        <Typography.Text type="secondary">
          Tables de multiplication · {selection?.classe.label}
        </Typography.Text>
      </div>

      {!session ? (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16, borderRadius: 8 }}
          message={
            <>
              <Link to={PARENT_LOGIN_PATH}>Connecte-toi</Link> pour sauvegarder ta progression.
            </>
          }
        />
      ) : null}

      {loading ? (
        <div className="lexigo-math-catalog-loading">
          <Spin />
        </div>
      ) : (
        <div className="lexigo-math-catalog-grid">
          {FUSEE_LEVELS.map((level) => {
            const best = progress?.bestScores[String(level.id)];
            const done = progress?.levelsCompleted.includes(level.id);
            const playUrl = `/math/fusee?${new URLSearchParams({
              niveau: String(level.id),
              annee,
            }).toString()}`;

            return (
              <Card
                key={level.id}
                className="lexigo-math-catalog-card"
                bordered={false}
                styles={{ body: { padding: 20 } }}
              >
                <div className="lexigo-math-catalog-card-inner">
                  <div className="lexigo-math-catalog-card-meta">
                    <Typography.Text type="secondary">Niveau {level.id}</Typography.Text>
                    <Typography.Title level={4} style={{ margin: "4px 0 0" }}>
                      {level.title}
                    </Typography.Title>
                    <Typography.Text type="secondary">{level.subtitle}</Typography.Text>
                    <Typography.Paragraph type="secondary" style={{ margin: "8px 0 0", fontSize: 13 }}>
                      Objectif : {level.targetAltitude} m
                    </Typography.Paragraph>
                    {done ? (
                      <Tag color="#00C875" style={{ marginTop: 8 }}>
                        Terminé{best != null ? ` · ${best} pts` : ""}
                      </Tag>
                    ) : best != null ? (
                      <Tag style={{ marginTop: 8 }}>Meilleur score : {best}</Tag>
                    ) : null}
                  </div>
                  <Link to={playUrl}>
                    <Button type="primary" icon={<RocketOutlined />} size="large">
                      Jouer
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
