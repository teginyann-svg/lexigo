import { Link } from "react-router-dom";
import { Breadcrumb, Card, Tag, Typography } from "antd";
import { EditOutlined, HomeOutlined } from "@ant-design/icons";
import { DICTATION_MODULE, ORTHOGRAPHE_TOPIC, getGameCategoryLabel } from "../../gameCatalog";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import { dicteeSearchParams } from "./dictationNav";

export function OrthographeHubView() {
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ?? selection?.groupe.label;

  if (!selection) return null;

  const dicteeParams = dicteeSearchParams(selection);

  return (
    <div className="lexigo-math-catalog lexigo-orthographe-hub">
      <Breadcrumb
        className="lexigo-math-catalog-breadcrumb"
        items={[
          { title: <HomeOutlined /> },
          { title: selection.classe.label },
          { title: groupeLabel },
          { title: selection.matiere.label },
          { title: ORTHOGRAPHE_TOPIC.label },
        ]}
      />

      <div className="lexigo-math-catalog-header">
        <Typography.Title level={2} style={{ margin: 0 }}>
          {ORTHOGRAPHE_TOPIC.label}
        </Typography.Title>
        <Typography.Text type="secondary">{selection.classe.label}</Typography.Text>
        <Typography.Paragraph type="secondary" style={{ margin: "8px 0 0", fontSize: 14 }}>
          Disponible de la 6ème à la 11ème — longueurs adaptées (40–60 / 70–100 / 100–150 mots).
        </Typography.Paragraph>
      </div>

      <div className="lexigo-math-catalog-grid">
        <Card
          className="lexigo-math-catalog-card"
          variant="borderless"
          styles={{ body: { padding: 20 } }}
        >
          <div className="lexigo-math-catalog-card-inner">
            <div className="lexigo-math-catalog-card-main">
              <div className="lexigo-math-catalog-card-meta">
                <div className="lexigo-math-catalog-header-title-row">
                  <Typography.Title level={4} style={{ margin: 0 }}>
                    {DICTATION_MODULE.label}
                  </Typography.Title>
                  <Tag>{getGameCategoryLabel(DICTATION_MODULE.category)}</Tag>
                </div>
                <Typography.Text type="secondary">{DICTATION_MODULE.subtitle}</Typography.Text>
              </div>
              <Link to={{ pathname: "/", search: `?${dicteeParams.toString()}` }}>
                <Typography.Link>
                  <EditOutlined /> Ouvrir
                </Typography.Link>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
