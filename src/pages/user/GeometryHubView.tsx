import { CompassOutlined, HomeOutlined } from "@ant-design/icons";
import {
  GEOMETRY_FIGURES_PLANES,
  GEOMETRY_TOPIC,
  getGameCategoryLabel,
} from "../../gameCatalog";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import { geometrieFiguresSearchParams } from "./geometryNav";
import { TopicHubCard, TopicHubShell } from "./TopicHubLayout";

export function GeometryHubView() {
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ??
    selection?.groupe.label;

  if (!selection) return null;

  const figuresParams = geometrieFiguresSearchParams(selection);

  return (
    <TopicHubShell
      className="lexigo-geometry-hub"
      breadcrumbItems={[
        { title: <HomeOutlined /> },
        { title: selection.classe.label },
        { title: groupeLabel },
        { title: selection.matiere.label },
        { title: GEOMETRY_TOPIC.label },
      ]}
      icon={<CompassOutlined />}
      title={GEOMETRY_TOPIC.label}
      classeLabel={selection.classe.label}
      lead="Commence par les cours du chapitre Figures géométriques planes."
    >
      <div className="lexigo-topic-hub-grid">
        <TopicHubCard
          index={0}
          title={GEOMETRY_FIGURES_PLANES.label}
          summary={GEOMETRY_FIGURES_PLANES.subtitle}
          tagLabel={getGameCategoryLabel(GEOMETRY_FIGURES_PLANES.category)}
          openTo={{ pathname: "/", search: `?${figuresParams.toString()}` }}
          openIcon={<CompassOutlined />}
        />
      </div>
    </TopicHubShell>
  );
}
