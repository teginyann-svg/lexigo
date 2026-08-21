import { HomeOutlined, RocketOutlined, ToolOutlined } from "@ant-design/icons";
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
import { TopicHubCard, TopicHubShell } from "./TopicHubLayout";

export function MultiplicationHubView() {
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ?? selection?.groupe.label;

  if (!selection) return null;

  const calculyHomeParams = calculyHomeSearchParams(selection);
  const spaceQuestHomeParams = spaceQuestHomeSearchParams(selection);
  const course = getMultiplicationCourse(selection.classe.key);

  return (
    <TopicHubShell
      className="lexigo-multiplication-hub"
      breadcrumbItems={[
        { title: <HomeOutlined /> },
        { title: selection.classe.label },
        { title: groupeLabel },
        { title: selection.matiere.label },
        { title: MULTIPLICATION_TOPIC.label },
      ]}
      icon={<ToolOutlined />}
      title={MULTIPLICATION_TOPIC.label}
      classeLabel={selection.classe.label}
      lead={course.description}
    >
      <div className="lexigo-topic-hub-grid">
        <TopicHubCard
          index={0}
          title={FABRIQUE_GAME.label}
          summary={FABRIQUE_GAME.subtitle}
          tagLabel={getGameCategoryLabel(FABRIQUE_GAME.category)}
          openTo={{ pathname: "/", search: `?${calculyHomeParams.toString()}` }}
          openIcon={<ToolOutlined />}
          cardClassName="lexigo-math-catalog-card--calculy"
          aside={
            <img
              className="lexigo-math-catalog-card-mascot"
              src={appAssetUrl("calculy/robot-catalog.png")}
              alt=""
              aria-hidden
              decoding="async"
            />
          }
        />
        <TopicHubCard
          index={1}
          title={SPACE_QUEST_GAME.label}
          summary={SPACE_QUEST_GAME.subtitle}
          tagLabel={getGameCategoryLabel(SPACE_QUEST_GAME.category)}
          openTo={{ pathname: "/", search: `?${spaceQuestHomeParams.toString()}` }}
          openIcon={<RocketOutlined />}
          cardClassName="lexigo-math-catalog-card--space-quest"
          aside={
            <div className="lexigo-math-catalog-card-mascot-wrap lexigo-math-catalog-card-mascot-wrap--rocket">
              <img
                className="lexigo-math-catalog-card-mascot lexigo-math-catalog-card-mascot--rocket"
                src={appAssetUrl("space-quest/rocket-catalog.png")}
                alt=""
                aria-hidden
                decoding="async"
              />
            </div>
          }
        />
      </div>
    </TopicHubShell>
  );
}
