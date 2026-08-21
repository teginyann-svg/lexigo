import { BookOutlined, EditOutlined, FormOutlined, HomeOutlined } from "@ant-design/icons";
import {
  CONJUGATION_CLOZE,
  CONJUGATION_PRACTICE,
  CONJUGATION_REF,
  CONJUGATION_TOPIC,
  getGameCategoryLabel,
} from "../../gameCatalog";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import {
  verboxEntrainementSearchParams,
  verboxPhrasesSearchParams,
  verboxSearchParams,
} from "./conjugationNav";
import { TopicHubCard, TopicHubShell } from "./TopicHubLayout";

export function ConjugationHubView() {
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ?? selection?.groupe.label;

  if (!selection) return null;

  const verboxParams = verboxSearchParams(selection);
  const practiceParams = verboxEntrainementSearchParams(selection);
  const clozeParams = verboxPhrasesSearchParams(selection);

  const modules = [
    {
      key: "verbox",
      meta: CONJUGATION_REF,
      params: verboxParams,
      icon: <BookOutlined />,
    },
    {
      key: "practice",
      meta: CONJUGATION_PRACTICE,
      params: practiceParams,
      icon: <EditOutlined />,
    },
    {
      key: "cloze",
      meta: CONJUGATION_CLOZE,
      params: clozeParams,
      icon: <FormOutlined />,
    },
  ] as const;

  return (
    <TopicHubShell
      className="lexigo-conjugation-hub"
      breadcrumbItems={[
        { title: <HomeOutlined /> },
        { title: selection.classe.label },
        { title: groupeLabel },
        { title: selection.matiere.label },
        { title: CONJUGATION_TOPIC.label },
      ]}
      icon={<BookOutlined />}
      title={CONJUGATION_TOPIC.label}
      classeLabel={selection.classe.label}
      lead="Verbox, Entraînement (formes) et Phrases (textes classiques à trous)."
    >
      <div className="lexigo-topic-hub-grid">
        {modules.map((mod, index) => (
          <TopicHubCard
            key={mod.key}
            index={index}
            title={mod.meta.label}
            summary={mod.meta.subtitle}
            tagLabel={getGameCategoryLabel(mod.meta.category)}
            openTo={{ pathname: "/", search: `?${mod.params.toString()}` }}
            openIcon={mod.icon}
            openLabel="Ouvrir"
          />
        ))}
      </div>
    </TopicHubShell>
  );
}
