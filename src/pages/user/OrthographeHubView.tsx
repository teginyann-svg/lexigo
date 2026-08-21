import { EditOutlined, HomeOutlined } from "@ant-design/icons";
import { DICTATION_MODULE, ORTHOGRAPHE_TOPIC, getGameCategoryLabel } from "../../gameCatalog";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import { dicteeSearchParams } from "./dictationNav";
import { TopicHubCard, TopicHubShell } from "./TopicHubLayout";

export function OrthographeHubView() {
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ?? selection?.groupe.label;

  if (!selection) return null;

  const dicteeParams = dicteeSearchParams(selection);

  return (
    <TopicHubShell
      className="lexigo-orthographe-hub"
      breadcrumbItems={[
        { title: <HomeOutlined /> },
        { title: selection.classe.label },
        { title: groupeLabel },
        { title: selection.matiere.label },
        { title: ORTHOGRAPHE_TOPIC.label },
      ]}
      icon={<EditOutlined />}
      title={ORTHOGRAPHE_TOPIC.label}
      classeLabel={selection.classe.label}
      lead="Dictées adaptées à ta classe — longueurs 40–60 / 70–100 / 100–150 mots."
    >
      <div className="lexigo-topic-hub-grid">
        <TopicHubCard
          index={0}
          title={DICTATION_MODULE.label}
          summary={DICTATION_MODULE.subtitle}
          tagLabel={getGameCategoryLabel(DICTATION_MODULE.category)}
          openTo={{ pathname: "/", search: `?${dicteeParams.toString()}` }}
          openIcon={<EditOutlined />}
        />
      </div>
    </TopicHubShell>
  );
}
