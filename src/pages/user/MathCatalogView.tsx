import { Link } from "react-router-dom";
import { Alert, Breadcrumb, Button, Card, Spin, Tag, Typography } from "antd";
import { HomeOutlined, RocketOutlined } from "@ant-design/icons";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { FUSEE_LEVELS } from "../../math/fusee/fuseeLevels";
import { getMultiplicationCourse } from "../../math/multiplicationCourse";
import { useFuseeProgressLoader } from "../../math/fusee/useFuseeSession";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import { PARENT_LOGIN_PATH } from "../../routes/appPaths";
import { getGameCategoryLabel, MULTIPLICATION_TOPIC, SPACE_QUEST_GAME } from "../../gameCatalog";
import { multiplicationHubSearchParams } from "./multiplicationNav";
import { MathCatalogCardAccent, mathCatalogAccentColor } from "./MathCatalogCardAccent";

export function MathCatalogView() {
  const selection = useUserCourseSelection();
  const { session } = useParentAuth();
  const annee = selection?.classe.key ?? "9";
  const { progress, loading } = useFuseeProgressLoader(annee, session);

  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ?? selection?.groupe.label;

  const hubParams = selection ? multiplicationHubSearchParams(selection) : null;
  const course = getMultiplicationCourse(annee);
  const fuseeLevels = FUSEE_LEVELS.filter((level) => course.fuseeLevelIds.includes(level.id));

  return (
    <div className="lexigo-math-catalog">
      <Breadcrumb
        className="lexigo-math-catalog-breadcrumb"
        items={[
          { title: <HomeOutlined /> },
          { title: selection?.classe.label },
          { title: groupeLabel },
          { title: selection?.matiere.label },
          {
            title: hubParams ? (
              <Link to={{ pathname: "/", search: `?${hubParams.toString()}` }}>
                {MULTIPLICATION_TOPIC.label}
              </Link>
            ) : (
              MULTIPLICATION_TOPIC.label
            ),
          },
          { title: SPACE_QUEST_GAME.label },
        ]}
      />

      <div className="lexigo-math-catalog-header">
        <div className="lexigo-math-catalog-header-title-row">
          <Typography.Title level={2} style={{ margin: 0 }}>
            {SPACE_QUEST_GAME.label}
          </Typography.Title>
          <Tag>{getGameCategoryLabel(SPACE_QUEST_GAME.category)}</Tag>
        </div>
        <Typography.Text type="secondary">
          {SPACE_QUEST_GAME.subtitle}
        </Typography.Text>
        <Typography.Paragraph type="secondary" style={{ margin: "8px 0 0", fontSize: 13 }}>
          {course.description}
        </Typography.Paragraph>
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
          {fuseeLevels.map((level) => {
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
                <div className="lexigo-math-catalog-card-inner lexigo-math-catalog-card-inner--with-accent">
                  <div className="lexigo-math-catalog-card-main">
                    <div className="lexigo-math-catalog-card-meta">
                      <Typography.Text type="secondary">Niveau {level.id}</Typography.Text>
                      <Typography.Title level={4} style={{ margin: "4px 0 0" }}>
                        {level.title}
                      </Typography.Title>
                      <Typography.Text type="secondary">{level.subtitle}</Typography.Text>
                      <Typography.Paragraph type="secondary" style={{ margin: "8px 0 0", fontSize: 13 }}>
                        Destination : {level.destinationLabel}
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
                  <MathCatalogCardAccent
                    value={level.id}
                    tone={done ? "success" : "active"}
                    color={mathCatalogAccentColor(level.id - 1)}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
