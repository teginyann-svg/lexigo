import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AutoComplete,
  Breadcrumb,
  Button,
  Card,
  Empty,
  Input,
  Popover,
  Spin,
  Table,
  Tag,
  Typography,
} from "antd";
import {
  BookOutlined,
  HomeOutlined,
  QuestionCircleOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  fetchVerbConjugation,
  searchConjugationApi,
  type ConjugationSearchHit,
  type ConjugationTable,
  type VerbConjugationPayload,
} from "../../api/conjugation";
import { ConjugationHardForm } from "../../conjugation/highlightHardForm";
import { CONJUGATION_REF, CONJUGATION_TOPIC } from "../../gameCatalog";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import { conjugationHubSearchParams } from "./conjugationNav";

function groupTablesByMode(tables: ConjugationTable[]) {
  const groups: {
    modeLabel: string;
    mode: string;
    tables: ConjugationTable[];
  }[] = [];
  for (const table of tables) {
    const last = groups[groups.length - 1];
    if (last && last.modeLabel === table.modeLabel) {
      last.tables.push(table);
    } else {
      groups.push({
        modeLabel: table.modeLabel,
        mode: table.mode,
        tables: [table],
      });
    }
  }
  return groups;
}

function auxiliaryTagModifier(auxiliary: string): string {
  const a = auxiliary.toLowerCase();
  const hasEtre = a.includes("être");
  const hasAvoir = a.includes("avoir");
  if (hasEtre && hasAvoir) return "lexigo-conjugation-verb-aux--mixed";
  if (hasEtre) return "lexigo-conjugation-verb-aux--etre";
  return "lexigo-conjugation-verb-aux--avoir";
}

/** Colonnes type Bescherelle : simples | composés (ou présent | passé). */
function splitBookColumns(mode: string, tables: ConjugationTable[]) {
  if (mode === "indicative" && tables.length >= 8) {
    return { left: tables.slice(0, 4), right: tables.slice(4, 8) };
  }
  if (mode === "subjunctive" && tables.length >= 4) {
    return { left: tables.slice(0, 2), right: tables.slice(2, 4) };
  }
  if (
    (mode === "conditional" ||
      mode === "imperative" ||
      mode === "infinitive" ||
      mode === "participle") &&
    tables.length >= 2
  ) {
    return { left: [tables[0]!], right: [tables[1]!] };
  }
  return null;
}

export function ConjugationReferenceView() {
  const selection = useUserCourseSelection();
  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ??
    selection?.groupe.label;

  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<ConjugationSearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [payload, setPayload] = useState<VerbConjugationPayload | null>(null);
  const [loadingVerb, setLoadingVerb] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 1) {
      setHits([]);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setSearching(true);
      void searchConjugationApi(q, 24)
        .then((next) => {
          if (!cancelled) setHits(next);
        })
        .catch((err: unknown) => {
          if (!cancelled) {
            setHits([]);
            setError(
              err instanceof Error ? err.message : "Recherche impossible",
            );
          }
        })
        .finally(() => {
          if (!cancelled) setSearching(false);
        });
    }, 220);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    if (!selected) {
      setPayload(null);
      return;
    }
    let cancelled = false;
    setLoadingVerb(true);
    setError(null);
    void fetchVerbConjugation(selected)
      .then((data) => {
        if (!cancelled) setPayload(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setPayload(null);
          setError(err instanceof Error ? err.message : "Verbe introuvable");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingVerb(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selected]);

  const options = useMemo(
    () =>
      hits.map((hit) => ({
        value: hit.infinitive,
        label: (
          <div className="lexigo-conjugation-hit">
            <span className="lexigo-conjugation-hit-inf">{hit.infinitive}</span>
            {hit.match === "form" && hit.matchedForm ? (
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                forme : {hit.matchedForm}
              </Typography.Text>
            ) : null}
          </div>
        ),
      })),
    [hits],
  );

  const modeGroups = payload ? groupTablesByMode(payload.tables) : [];

  if (!selection) return null;

  return (
    <div className="lexigo-conjugation-ref">
      <Breadcrumb
        className="lexigo-math-catalog-breadcrumb lexigo-conjugation-breadcrumb"
        items={[
          { title: <HomeOutlined /> },
          { title: selection.classe.label },
          { title: groupeLabel },
          { title: selection.matiere.label },
          {
            title: (
              <Link
                to={{
                  pathname: "/",
                  search: `?${conjugationHubSearchParams(selection).toString()}`,
                }}
              >
                {CONJUGATION_TOPIC.label}
              </Link>
            ),
          },
          { title: CONJUGATION_REF.label },
        ]}
      />

      <div className="lexigo-conjugation-hero">
        <div className="lexigo-conjugation-hero-inner">
          <div className="lexigo-conjugation-hero-copy">
            <span className="lexigo-conjugation-hero-kicker">
              <BookOutlined />
              Français · conjugaison
            </span>
            <div className="lexigo-math-catalog-header-title-row">
              <Typography.Title
                level={2}
                className="lexigo-conjugation-hero-title"
                style={{ margin: 0 }}
              >
                {CONJUGATION_REF.label}
                <span className="lexigo-title-help-slot">
                  <Popover
                    trigger="click"
                    placement="bottomLeft"
                    title="Comment utiliser Verbox"
                    content={
                      <div className="lexigo-conjugation-help lexigo-help">
                        <p>
                          1. Cherche un verbe ou une forme conjuguée, puis ouvre
                          le tableau des temps.
                        </p>
                        <ul
                          className="lexigo-help-controls"
                          aria-label="Contrôles"
                        >
                          <li>
                            <span className="lexigo-help-chip" aria-hidden>
                              <SearchOutlined />
                            </span>
                            <span className="lexigo-help-control-text">
                              <strong>Rechercher</strong>
                              <span>
                                Ex. <em>écrire</em>, <em>mangeons</em>
                              </span>
                            </span>
                          </li>
                          <li>
                            <span className="lexigo-help-chip" aria-hidden>
                              <BookOutlined />
                            </span>
                            <span className="lexigo-help-control-text">
                              <strong>Tableau</strong>
                              <span>Modes et temps du verbe</span>
                            </span>
                          </li>
                          <li>
                            <span
                              className="lexigo-help-chip lexigo-help-chip--accent"
                              aria-hidden
                            >
                              a
                            </span>
                            <span className="lexigo-help-control-text">
                              <strong>Terminaisons</strong>
                              <span>Les formes difficiles sont en rouge</span>
                            </span>
                          </li>
                        </ul>
                        <p>
                          2. Choisis une suggestion dans la liste pour afficher
                          la conjugaison.
                        </p>
                      </div>
                    }
                  >
                    <Button
                      type="text"
                      size="small"
                      className="lexigo-conjugation-help-btn"
                      icon={<QuestionCircleOutlined />}
                      aria-label="Comment utiliser Verbox"
                    />
                  </Popover>
                </span>
              </Typography.Title>
            </div>
          </div>
        </div>

        <div className="lexigo-conjugation-search-wrap">
          <AutoComplete
            className="lexigo-conjugation-search"
            options={options}
            onSelect={(value) => {
              setSelected(String(value));
              setQuery(String(value));
            }}
            value={query}
            onChange={setQuery}
            style={{ width: "100%" }}
          >
            <Input
              size="large"
              allowClear
              prefix={<SearchOutlined />}
              suffix={searching ? <Spin size="small" /> : null}
              placeholder="Ex. être, mangeons, furent…"
              aria-label="Rechercher un verbe"
            />
          </AutoComplete>
        </div>
      </div>

      {error ? (
        <Typography.Text
          type="danger"
          style={{ display: "block", marginTop: 12 }}
        >
          {error}
        </Typography.Text>
      ) : null}

      <div className="lexigo-conjugation-result">
        {loadingVerb ? (
          <div className="lexigo-conjugation-loading">
            <Spin size="large" />
          </div>
        ) : null}

        {!loadingVerb && !payload && !error ? (
          <div className="lexigo-conjugation-empty">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <span>
                  Tapez un verbe — <em>écrire</em>, <em>mangeons</em>,{" "}
                  <em>furent</em>…
                  <br />
                  puis choisissez une suggestion pour ouvrir le tableau.
                </span>
              }
            />
          </div>
        ) : null}

        {payload ? (
          <div className="lexigo-conjugation-verb" key={payload.infinitive}>
            <div className="lexigo-conjugation-verb-header">
              <div className="lexigo-conjugation-verb-title-block">
                <Typography.Title
                  level={3}
                  className="lexigo-conjugation-verb-infinitive"
                  style={{ margin: 0 }}
                >
                  {payload.infinitive}
                </Typography.Title>
                {payload.groupLabel ? (
                  <Typography.Text
                    type="secondary"
                    className="lexigo-conjugation-verb-group"
                  >
                    {payload.groupLabel}
                  </Typography.Text>
                ) : null}
              </div>
              {payload.auxiliary ? (
                <Tag
                  className={`lexigo-conjugation-verb-aux ${auxiliaryTagModifier(payload.auxiliary)}`}
                >
                  auxiliaire {payload.auxiliary}
                </Tag>
              ) : null}
            </div>

            {modeGroups.map((group) => {
              const cols = splitBookColumns(group.mode, group.tables);
              const renderTableCard = (table: ConjugationTable) => (
                <Card
                  key={`${table.mode}-${table.tense}`}
                  size="small"
                  className="lexigo-conjugation-tense-card"
                  title={table.tenseLabel}
                  variant="borderless"
                >
                  <Table
                    size="small"
                    pagination={false}
                    showHeader={false}
                    rowKey={(row) =>
                      `${table.tense}-${row.pronounIndex}-${row.pronoun}-${row.form}`
                    }
                    dataSource={table.rows}
                    columns={[
                      ...(table.rows.some((r) => r.pronoun)
                        ? [
                            {
                              dataIndex: "pronoun" as const,
                              width: "36%",
                              render: (value: string) => (
                                <Typography.Text type="secondary">
                                  {value}
                                </Typography.Text>
                              ),
                            },
                          ]
                        : []),
                      {
                        dataIndex: "form",
                        render: (value: string) => (
                          <ConjugationHardForm
                            infinitive={payload.infinitive}
                            form={value}
                          />
                        ),
                      },
                    ]}
                  />
                </Card>
              );

              return (
                <section
                  key={group.modeLabel}
                  className={`lexigo-conjugation-mode lexigo-conjugation-mode--${group.mode}`}
                >
                  <Typography.Title
                    level={4}
                    className="lexigo-conjugation-mode-title"
                    style={{ margin: "0 0 12px" }}
                  >
                    {group.modeLabel}
                  </Typography.Title>
                  {cols ? (
                    <div className="lexigo-conjugation-book-cols">
                      <div className="lexigo-conjugation-book-col">
                        {cols.left.map(renderTableCard)}
                      </div>
                      <div className="lexigo-conjugation-book-col">
                        {cols.right.map(renderTableCard)}
                      </div>
                    </div>
                  ) : (
                    <div className="lexigo-conjugation-tense-grid">
                      {group.tables.map(renderTableCard)}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
