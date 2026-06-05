import { Link } from "react-router-dom";
import { Breadcrumb, Card, Tag, Typography } from "antd";
import { HomeOutlined, ToolOutlined, RocketOutlined } from "@ant-design/icons";
import { appAssetUrl } from "../../appBaseUrl";
import {
  FABRIQUE_GAME,
  getGameCategoryLabel,
  MULTIPLICATION_TOPIC,
  SPACE_QUEST_GAME,
} from "../../gameCatalog";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import { getMultiplicationCourse } from "../../math/multiplicationCourse";
import { calculyHomeSearchParams, spaceQuestHomeSearchParams } from "./multiplicationNav";

export function MultiplicationHubView() {
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ?? selection?.groupe.label;

  if (!selection) return null;

  const calculyHomeParams = calculyHomeSearchParams(selection);
  const spaceQuestHomeParams = spaceQuestHomeSearchParams(selection);
  const course = getMultiplicationCourse(selection.classe.key);

  return (
    <div className="lexigo-math-catalog">
      <Breadcrumb
        className="lexigo-math-catalog-breadcrumb"
        items={[
          { title: <HomeOutlined /> },
          { title: selection.classe.label },
          { title: groupeLabel },
          { title: selection.matiere.label },
          { title: MULTIPLICATION_TOPIC.label },
        ]}
      />

      <div className="lexigo-math-catalog-header">
        <Typography.Title level={2} style={{ margin: 0 }}>
          {MULTIPLICATION_TOPIC.label}
        </Typography.Title>
        <Typography.Text type="secondary">{selection.classe.label}</Typography.Text>
        <Typography.Paragraph type="secondary" style={{ margin: "8px 0 0", fontSize: 14 }}>
          {course.description}
        </Typography.Paragraph>
      </div>

      <div className="lexigo-math-catalog-grid">
        <Card
          className="lexigo-math-catalog-card lexigo-math-catalog-card--calculy"
          bordered={false}
          styles={{ body: { padding: 20 } }}
        >
          <div className="lexigo-math-catalog-card-inner lexigo-math-catalog-card-inner--with-mascot">
            <div className="lexigo-math-catalog-card-main">
              <div className="lexigo-math-catalog-card-meta">
                <div className="lexigo-math-catalog-header-title-row">
                  <Typography.Title level={4} style={{ margin: 0 }}>
                    {FABRIQUE_GAME.label}
                  </Typography.Title>
                  <Tag>{getGameCategoryLabel(FABRIQUE_GAME.category)}</Tag>
                </div>
                <Typography.Text type="secondary">{FABRIQUE_GAME.subtitle}</Typography.Text>
              </div>
              <Link to={{ pathname: "/", search: `?${calculyHomeParams.toString()}` }}>
                <Typography.Link>
                  <ToolOutlined /> Ouvrir
                </Typography.Link>
              </Link>
            </div>
            <img
              className="lexigo-math-catalog-card-mascot"
              src={appAssetUrl("calculy/robot-catalog.png")}
              alt=""
              aria-hidden
              decoding="async"
            />
          </div>
        </Card>

        <Card
          className="lexigo-math-catalog-card lexigo-math-catalog-card--space-quest"
          bordered={false}
          styles={{ body: { padding: 20 } }}
        >
          <div className="lexigo-math-catalog-card-inner lexigo-math-catalog-card-inner--with-mascot">
            <div className="lexigo-math-catalog-card-main">
              <div className="lexigo-math-catalog-card-meta">
                <div className="lexigo-math-catalog-header-title-row">
                  <Typography.Title level={4} style={{ margin: 0 }}>
                    {SPACE_QUEST_GAME.label}
                  </Typography.Title>
                  <Tag>{getGameCategoryLabel(SPACE_QUEST_GAME.category)}</Tag>
                </div>
                <Typography.Text type="secondary">{SPACE_QUEST_GAME.subtitle}</Typography.Text>
              </div>
              <Link to={{ pathname: "/", search: `?${spaceQuestHomeParams.toString()}` }}>
                <Typography.Link>
                  <RocketOutlined /> Ouvrir
                </Typography.Link>
              </Link>
            </div>
            <div className="lexigo-math-catalog-card-mascot-wrap lexigo-math-catalog-card-mascot-wrap--rocket">
              <img
                className="lexigo-math-catalog-card-mascot lexigo-math-catalog-card-mascot--rocket"
                src={appAssetUrl("space-quest/rocket-catalog.png")}
                alt=""
                aria-hidden
                decoding="async"
              />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
