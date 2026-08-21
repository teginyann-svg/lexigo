import { Typography } from "antd";
import { HomeOutlined, ReadOutlined } from "@ant-design/icons";
import { TEXTES_TOPIC, getGameCategoryLabel } from "../../gameCatalog";
import { listTextesLessons } from "../../francais/textes/textesCourse";
import { getTextesRecognitionQuiz } from "../../francais/textes/genresRecognitionQuiz";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import { textesCoursSearchParams } from "./textesNav";
import {
  TopicHubCard,
  TopicHubShell,
  topicHubExerciceLabel,
} from "./TopicHubLayout";

/** Hub Français — L'écrit : liste des cours. */
export function TextesHubView() {
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ??
    selection?.groupe.label;

  if (!selection) return null;

  const lessons = listTextesLessons(selection.classe.key);

  return (
    <TopicHubShell
      className="lexigo-textes-hub"
      breadcrumbItems={[
        { title: <HomeOutlined /> },
        { title: selection.classe.label },
        { title: groupeLabel },
        { title: selection.matiere.label },
        { title: TEXTES_TOPIC.label },
      ]}
      icon={<ReadOutlined />}
      title={TEXTES_TOPIC.label}
      classeLabel={selection.classe.label}
      lead="Cours pour lire et analyser les textes — genres, narrateur, roman…"
    >
      {lessons.length === 0 ? (
        <Typography.Paragraph type="secondary" style={{ marginTop: 8 }}>
          Aucun cours pour {selection.classe.label} pour le moment.
        </Typography.Paragraph>
      ) : (
        <div className="lexigo-topic-hub-grid">
          {lessons.map((lesson, index) => {
            const params = textesCoursSearchParams(selection, { lecon: lesson.id });
            const quiz = getTextesRecognitionQuiz(lesson.id);
            const secondaryLinks =
              quiz && quiz.items.length > 0
                ? [
                    {
                      label: topicHubExerciceLabel(quiz.title, quiz.items.length),
                      to: {
                        pathname: "/",
                        search: `?${textesCoursSearchParams(selection, {
                          lecon: lesson.id,
                          exercice: true,
                        }).toString()}`,
                      },
                    },
                  ]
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
