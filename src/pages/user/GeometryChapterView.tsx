import { Link, useSearchParams } from "react-router-dom";
import { Breadcrumb, Card, Tag, Typography } from "antd";
import { BookOutlined, HomeOutlined, ReadOutlined } from "@ant-design/icons";
import {
  GEOMETRY_FIGURES_PLANES,
  GEOMETRY_TOPIC,
  getGameCategoryLabel,
} from "../../gameCatalog";
import {
  FIGURES_PLANES_CHAPTER_ID,
  getGeometryChapter,
} from "../../math/geometry/geometryCourse";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import {
  geometrieCoursSearchParams,
  geometrieHubSearchParams,
} from "./geometryNav";

export function GeometryChapterView() {
  const [searchParams] = useSearchParams();
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ??
    selection?.groupe.label;

  const chapterId =
    searchParams.get("chapitre")?.trim() || FIGURES_PLANES_CHAPTER_ID;
  const chapter = getGeometryChapter(chapterId);

  if (!selection || !chapter) return null;

  const hubParams = geometrieHubSearchParams(selection);

  return (
    <div className="lexigo-math-catalog lexigo-geometry-chapter">
      <Breadcrumb
        className="lexigo-math-catalog-breadcrumb"
        items={[
          { title: <HomeOutlined /> },
          { title: selection.classe.label },
          { title: groupeLabel },
          { title: selection.matiere.label },
          {
            title: (
              <Link to={{ pathname: "/", search: `?${hubParams.toString()}` }}>
                {GEOMETRY_TOPIC.label}
              </Link>
            ),
          },
          { title: chapter.label },
        ]}
      />

      <div className="lexigo-math-catalog-header">
        <div className="lexigo-math-catalog-header-title-row">
          <Typography.Title level={2} style={{ margin: 0 }}>
            {chapter.label}
          </Typography.Title>
          <Tag>{getGameCategoryLabel(GEOMETRY_FIGURES_PLANES.category)}</Tag>
        </div>
        <Typography.Text type="secondary">{selection.classe.label}</Typography.Text>
        <Typography.Paragraph type="secondary" style={{ margin: "8px 0 0", fontSize: 14 }}>
          {chapter.subtitle}. Lis les leçons dans l’ordre — les exercices viendront ensuite.
        </Typography.Paragraph>
      </div>

      <Typography.Title level={4} style={{ margin: "8px 0 12px" }}>
        <ReadOutlined /> Cours
      </Typography.Title>

      <div className="lexigo-math-catalog-grid">
        {chapter.lessons.map((lesson, index) => {
          const params = geometrieCoursSearchParams(selection, {
            chapitre: chapter.id,
            lecon: lesson.id,
          });
          return (
            <Card
              key={lesson.id}
              className="lexigo-math-catalog-card"
              variant="borderless"
              styles={{ body: { padding: 20 } }}
            >
              <div className="lexigo-math-catalog-card-inner">
                <div className="lexigo-math-catalog-card-main">
                  <div className="lexigo-math-catalog-card-meta">
                    <div className="lexigo-math-catalog-header-title-row">
                      <Typography.Title level={4} style={{ margin: 0 }}>
                        {index + 1}. {lesson.title}
                      </Typography.Title>
                    </div>
                    <Typography.Text type="secondary">{lesson.summary}</Typography.Text>
                  </div>
                  <Link to={{ pathname: "/", search: `?${params.toString()}` }}>
                    <Typography.Link>
                      <BookOutlined /> Lire
                    </Typography.Link>
                  </Link>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
