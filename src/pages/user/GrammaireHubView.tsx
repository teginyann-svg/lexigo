import { Typography } from "antd";
import { FormOutlined, HomeOutlined, ReadOutlined } from "@ant-design/icons";
import { GRAMMAIRE_TOPIC, getGameCategoryLabel } from "../../gameCatalog";
import { listGrammaireLessons } from "../../francais/grammaire/grammaireCourse";
import { listGrammaireExercises } from "../../francais/grammaire/grammaireQuiz";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import { grammaireCoursSearchParams } from "./grammaireNav";
import {
  TopicHubCard,
  TopicHubShell,
  topicHubExerciceLabel,
} from "./TopicHubLayout";

/** Hub Français — Grammaire : liste des cours. */
export function GrammaireHubView() {
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ??
    selection?.groupe.label;

  if (!selection) return null;

  const lessons = listGrammaireLessons(selection.classe.key);

  return (
    <TopicHubShell
      className="lexigo-grammaire-hub"
      breadcrumbItems={[
        { title: <HomeOutlined /> },
        { title: selection.classe.label },
        { title: groupeLabel },
        { title: selection.matiere.label },
        { title: GRAMMAIRE_TOPIC.label },
      ]}
      icon={<FormOutlined />}
      title={GRAMMAIRE_TOPIC.label}
      classeLabel={selection.classe.label}
      lead="Cours clairs et exercices pour comprendre la phrase — selon ta classe."
    >
      {lessons.length === 0 ? (
        <Typography.Paragraph type="secondary" style={{ marginTop: 8 }}>
          Aucun cours de grammaire pour {selection.classe.label} pour le moment.
        </Typography.Paragraph>
      ) : (
        <div className="lexigo-topic-hub-grid">
          {lessons.map((lesson, index) => {
            const params = grammaireCoursSearchParams(selection, { lecon: lesson.id });
            const exercises = listGrammaireExercises(lesson.id);
            const secondaryLinks =
              exercises.length > 0
                ? exercises.map((ex) => ({
                    label: topicHubExerciceLabel(ex.title, ex.itemCount),
                    to: {
                      pathname: "/",
                      search: `?${grammaireCoursSearchParams(selection, {
                        lecon: lesson.id,
                        exercice: ex.id,
                      }).toString()}`,
                    },
                  }))
                : undefined;
            return (
              <TopicHubCard
                key={lesson.id}
                index={index}
                title={lesson.title}
                summary={lesson.summary}
                tagLabel={getGameCategoryLabel("apprendre")}
                openTo={{ pathname: "/", search: `?${params.toString()}` }}
                openIcon={<ReadOutlined />}
                secondaryLinks={secondaryLinks}
              />
            );
          })}
        </div>
      )}
    </TopicHubShell>
  );
}
