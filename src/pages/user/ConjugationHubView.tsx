import { Link } from "react-router-dom";
import { Breadcrumb, Card, Tag, Typography } from "antd";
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

export function ConjugationHubView() {
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ?? selection?.groupe.label;

  if (!selection) return null;

  const verboxParams = verboxSearchParams(selection);
  const practiceParams = verboxEntrainementSearchParams(selection);
  const clozeParams = verboxPhrasesSearchParams(selection);

  return (
    <div className="lexigo-math-catalog lexigo-conjugation-hub">
      <Breadcrumb
        className="lexigo-math-catalog-breadcrumb"
        items={[
          { title: <HomeOutlined /> },
          { title: selection.classe.label },
          { title: groupeLabel },
          { title: selection.matiere.label },
          { title: CONJUGATION_TOPIC.label },
        ]}
      />

      <div className="lexigo-math-catalog-header">
        <Typography.Title level={2} style={{ margin: 0 }}>
          {CONJUGATION_TOPIC.label}
        </Typography.Title>
        <Typography.Text type="secondary">{selection.classe.label}</Typography.Text>
        <Typography.Paragraph type="secondary" style={{ margin: "8px 0 0", fontSize: 14 }}>
          Disponible de la 6ème à la 11ème — Verbox, Entraînement (formes) et Phrases (textes
          classiques à trous).
        </Typography.Paragraph>
      </div>

      <div className="lexigo-math-catalog-grid">
        <Card
          className="lexigo-math-catalog-card lexigo-conjugation-hub-card"
          variant="borderless"
          styles={{ body: { padding: 20 } }}
        >
          <div className="lexigo-math-catalog-card-inner">
            <div className="lexigo-math-catalog-card-main">
              <div className="lexigo-math-catalog-card-meta">
                <div className="lexigo-math-catalog-header-title-row">
                  <Typography.Title level={4} style={{ margin: 0 }}>
                    {CONJUGATION_REF.label}
                  </Typography.Title>
                  <Tag>{getGameCategoryLabel(CONJUGATION_REF.category)}</Tag>
                </div>
                <Typography.Text type="secondary">{CONJUGATION_REF.subtitle}</Typography.Text>
              </div>
              <Link to={{ pathname: "/", search: `?${verboxParams.toString()}` }}>
                <Typography.Link>
                  <BookOutlined /> Ouvrir
                </Typography.Link>
              </Link>
            </div>
          </div>
        </Card>

        <Card
          className="lexigo-math-catalog-card lexigo-conjugation-hub-card"
          variant="borderless"
          styles={{ body: { padding: 20 } }}
        >
          <div className="lexigo-math-catalog-card-inner">
            <div className="lexigo-math-catalog-card-main">
              <div className="lexigo-math-catalog-card-meta">
                <div className="lexigo-math-catalog-header-title-row">
                  <Typography.Title level={4} style={{ margin: 0 }}>
                    {CONJUGATION_PRACTICE.label}
                  </Typography.Title>
                  <Tag>{getGameCategoryLabel(CONJUGATION_PRACTICE.category)}</Tag>
                </div>
                <Typography.Text type="secondary">{CONJUGATION_PRACTICE.subtitle}</Typography.Text>
              </div>
              <Link to={{ pathname: "/", search: `?${practiceParams.toString()}` }}>
                <Typography.Link>
                  <EditOutlined /> Ouvrir
                </Typography.Link>
              </Link>
            </div>
          </div>
        </Card>

        <Card
          className="lexigo-math-catalog-card lexigo-conjugation-hub-card"
          variant="borderless"
          styles={{ body: { padding: 20 } }}
        >
          <div className="lexigo-math-catalog-card-inner">
            <div className="lexigo-math-catalog-card-main">
              <div className="lexigo-math-catalog-card-meta">
                <div className="lexigo-math-catalog-header-title-row">
                  <Typography.Title level={4} style={{ margin: 0 }}>
                    {CONJUGATION_CLOZE.label}
                  </Typography.Title>
                  <Tag>{getGameCategoryLabel(CONJUGATION_CLOZE.category)}</Tag>
                </div>
                <Typography.Text type="secondary">{CONJUGATION_CLOZE.subtitle}</Typography.Text>
              </div>
              <Link to={{ pathname: "/", search: `?${clozeParams.toString()}` }}>
                <Typography.Link>
                  <FormOutlined /> Ouvrir
                </Typography.Link>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
