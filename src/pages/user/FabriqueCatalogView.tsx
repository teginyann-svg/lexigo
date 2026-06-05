import React from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { Alert, Breadcrumb, Button, Card, Spin, Tag, Typography } from "antd";
import { HomeOutlined, ToolOutlined } from "@ant-design/icons";
import { useParentAuth } from "../../auth/ParentAuthContext";
import {
  FABRIQUE_GAME,
  getGameCategoryLabel,
  MULTIPLICATION_TOPIC,
} from "../../gameCatalog";
import { useFabriqueProgressLoader } from "../../math/fabrique/useFabriqueSession";
import { saveFabriqueProgressLocal } from "../../math/fabrique/fabriqueProgressStorage";
import type { FabriqueProgressPayload } from "../../math/fabrique/fabriqueTypes";
import {
  getTableProgress,
  isTableFullyRepaired,
  nextTierForTable,
} from "../../math/fabrique/fabriqueGame";
import { FABRIQUE_MIN_TABLE } from "../../math/fabrique/fabriqueTypes";
import { getMultiplicationCourse } from "../../math/multiplicationCourse";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import { PARENT_LOGIN_PATH } from "../../routes/appPaths";
import { multiplicationHubSearchParams } from "./multiplicationNav";
import { MathCatalogCardAccent, mathCatalogAccentColor } from "./MathCatalogCardAccent";

export function FabriqueCatalogView() {
  const selection = useUserCourseSelection();
  const { session } = useParentAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const annee = searchParams.get("annee")?.trim() || selection?.classe.key || "9";
  const { progress, loading, reload } = useFabriqueProgressLoader(annee, session);

  React.useEffect(() => {
    const navState = location.state as { fabriqueProgress?: FabriqueProgressPayload } | null;
    if (navState?.fabriqueProgress) {
      saveFabriqueProgressLocal(annee, navState.fabriqueProgress);
    }
    void reload();
  }, [location.key, annee, reload]);

  React.useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") void reload();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [reload]);

  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ?? selection?.groupe.label;

  if (!selection) return null;

  const hubParams = multiplicationHubSearchParams(selection);
  const course = getMultiplicationCourse(annee);
  const tables = [...course.fabriqueTables];

  return (
    <div className="lexigo-math-catalog">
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
                {MULTIPLICATION_TOPIC.label}
              </Link>
            ),
          },
          { title: FABRIQUE_GAME.label },
        ]}
      />

      <div className="lexigo-math-catalog-header">
        <div className="lexigo-math-catalog-header-title-row">
          <Typography.Title level={2} style={{ margin: 0 }}>
            {FABRIQUE_GAME.label}
          </Typography.Title>
          <Tag>{getGameCategoryLabel(FABRIQUE_GAME.category)}</Tag>
        </div>
        <Typography.Text type="secondary">
          {FABRIQUE_GAME.subtitle}
        </Typography.Text>
        <Typography.Paragraph type="secondary" style={{ margin: "8px 0 0", fontSize: 13 }}>
          {course.description}
        </Typography.Paragraph>
        <Typography.Paragraph type="secondary" style={{ margin: "4px 0 0", fontSize: 13 }}>
          Choisis une table et progresse sur 3 niveaux pour la réparer.
        </Typography.Paragraph>
      </div>

      {!session ? (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16, borderRadius: 8 }}
          message={
            <>
              <Link to={PARENT_LOGIN_PATH}>Connecte-toi</Link> pour sauvegarder ta progression.
            </>
          }
        />
      ) : null}

      {loading ? (
        <div className="lexigo-math-catalog-loading">
          <Spin />
        </div>
      ) : (
        <div className="lexigo-math-catalog-grid">
          {tables.map((table) => {
            const tp = getTableProgress(progress, table);
            const repaired = isTableFullyRepaired(progress, table);
            const nextTier = nextTierForTable(progress, table);
            const playUrl = `/math/fabrique?${new URLSearchParams({
              table: String(table),
              tier: String(nextTier ?? 3),
              annee,
            }).toString()}`;

            return (
              <Card
                key={table}
                className={`lexigo-math-catalog-card${repaired ? " lexigo-math-catalog-card--repaired" : ""}`}
                bordered={false}
                styles={{ body: { padding: 20 } }}
              >
                <div className="lexigo-math-catalog-card-inner lexigo-math-catalog-card-inner--with-accent">
                  <div className="lexigo-math-catalog-card-main">
                    <div className="lexigo-math-catalog-card-meta">
                      <Typography.Title level={4} style={{ margin: 0 }}>
                        Table de {table}
                      </Typography.Title>
                      {repaired ? (
                        <Tag color="#00C875" style={{ marginTop: 8 }}>
                          Réparée
                        </Tag>
                      ) : (
                        <Tag style={{ marginTop: 8 }}>
                          Niveau {nextTier}/3
                          {tp.tierCompleted > 0 ? ` · ${tp.tierCompleted} terminé${tp.tierCompleted > 1 ? "s" : ""}` : ""}
                        </Tag>
                      )}
                    </div>
                    {nextTier ? (
                      <Link to={playUrl}>
                        <Button type="primary" icon={<ToolOutlined />} size="large">
                          Réparer
                        </Button>
                      </Link>
                    ) : (
                      <Link to={playUrl}>
                        <Button size="large">Rejouer</Button>
                      </Link>
                    )}
                  </div>
                  <MathCatalogCardAccent
                    value={table}
                    tone={repaired ? "success" : "active"}
                    color={mathCatalogAccentColor(table - FABRIQUE_MIN_TABLE)}
                    showCheck={repaired}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
