import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  App,
  Breadcrumb,
  Button,
  Card,
  Empty,
  Input,
  Modal,
  Popconfirm,
  QRCode,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
  Typography,
  Upload,
} from "antd";
import {
  CopyOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  HomeOutlined,
  LinkOutlined,
  PlayCircleOutlined,
  PlusOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import type { VocabList } from "../api/types";
import { createList, deleteList, listLists, patchList } from "../api/lists";
import { LEXIGO_NAME, SKOLIA_NAME } from "../brand";
import { ADMIN_HOME_PATH, USER_HOME_PATH, adminListEditPath } from "../routes/appPaths";
import { AdminPlayLauncher } from "../components/AdminPlayLauncher";
import { formatSchoolYearsDisplay } from "../schoolYears";
import { filterAdminLists, splitAdminListsByRubrique } from "./admin/groupAdminLists";

function downloadListAsJson(list: VocabList): void {
  const json = JSON.stringify(list, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safeTitle = (list.title || "liste").trim().replace(/[^\w.-]+/g, "_") || "liste";
  a.href = url;
  a.download = `${safeTitle}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Imports a list from a JSON file. Always creates a NEW list (fresh server-side ID,
 * never overwrites). The imported `published` flag is ignored — imports land as drafts
 * to avoid accidentally exposing data. `correctionRules` is only forwarded when present;
 * otherwise the server's defaults apply.
 */
async function importListFromJson(file: File): Promise<VocabList> {
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Fichier JSON invalide");
  }
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Fichier JSON invalide : objet attendu");
  }
  const p = parsed as Partial<VocabList>;
  const created = await createList();
  const patch: Parameters<typeof patchList>[1] = {
    title: typeof p.title === "string" ? p.title : "",
    description: typeof p.description === "string" ? p.description : "",
    subject: typeof p.subject === "string" ? p.subject : "",
    classe: typeof p.classe === "string" ? p.classe : "",
    annee: Array.isArray(p.annee)
      ? p.annee.map(String).join(",")
      : typeof p.annee === "string"
        ? p.annee
        : "",
    niveau: typeof p.niveau === "string" ? p.niveau : "",
    tracks: Array.isArray(p.tracks)
      ? p.tracks.map(String).join(",")
      : typeof p.tracks === "string"
        ? p.tracks
        : "",
    published: false,
    entries: Array.isArray(p.entries) ? p.entries : [],
  };
  if (p.correctionRules && typeof p.correctionRules === "object") {
    patch.correctionRules = p.correctionRules;
  }
  return await patchList(created.id, patch);
}

export function HomePage() {
  const nav = useNavigate();
  const { message } = App.useApp();
  const [lists, setLists] = useState<VocabList[]>([]);
  const [busy, setBusy] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [listSearch, setListSearch] = useState("");
  const [playLauncher, setPlayLauncher] = useState<{ id: string; title: string } | null>(null);

  const filteredLists = useMemo(() => filterAdminLists(lists, listSearch), [lists, listSearch]);

  const { published: publishedLists, drafts: draftLists } = useMemo(
    () => splitAdminListsByRubrique(filteredLists),
    [filteredLists],
  );

  useEffect(() => {
    void (async () => {
      setBusy(true);
      try {
        setLists(await listLists());
      } catch (e) {
        message.error(e instanceof Error ? e.message : String(e));
      } finally {
        setBusy(false);
      }
    })();
  }, []);

  const columns = useMemo<ColumnsType<VocabList>>(
    () => [
      {
        title: "Liste",
        dataIndex: "title",
        key: "title",
        sorter: (a, b) => (a.title ?? "").localeCompare(b.title ?? "", "fr", { sensitivity: "base" }),
        render: (_, row) => (
          <Space direction="vertical" size={0}>
            <Typography.Text strong>{row.title || "Sans titre"}</Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {row.subject || "—"} {row.classe ? `• ${row.classe}` : ""}
            </Typography.Text>
          </Space>
        ),
      },
      {
        title: "Entrées",
        dataIndex: "entries",
        key: "entries",
        width: 120,
        render: (_, row) => <Tag>{row.entries.length}</Tag>,
      },
      {
        title: "Niveau",
        dataIndex: "niveau",
        key: "niveau",
        width: 110,
        responsive: ["md"],
        sorter: (a, b) =>
          (a.niveau ?? "").localeCompare(b.niveau ?? "", "fr", { numeric: true, sensitivity: "base" }),
        render: (_, row) => <Typography.Text>{row.niveau || "—"}</Typography.Text>,
      },
      {
        title: "Année",
        dataIndex: "annee",
        key: "annee",
        width: 110,
        responsive: ["md"],
        sorter: (a, b) =>
          (a.annee ?? "").localeCompare(b.annee ?? "", "fr", { numeric: true, sensitivity: "base" }),
        render: (_, row) => <Typography.Text>{formatSchoolYearsDisplay(row.annee)}</Typography.Text>,
      },
      {
        title: "Publié",
        dataIndex: "published",
        key: "published",
        width: 110,
        render: (_, row) => (
          <Switch
            size="small"
            checked={row.published}
            onChange={async (checked) => {
              try {
                const updated = await patchList(row.id, { published: checked });
                setLists((prev) => prev.map((x) => (x.id === row.id ? updated : x)));
              } catch (e) {
                message.error(e instanceof Error ? e.message : String(e));
              }
            }}
          />
        ),
      },
      {
        title: "",
        key: "actions",
        width: 264,
        render: (_, row) => (
          <Space size={4}>
            <Tooltip title="Éditer" placement="bottom">
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() => nav(adminListEditPath(row.id))}
              />
            </Tooltip>
            <Tooltip title="Voir les jeux créés" placement="bottom">
              <Button
                type="text"
                className="lexigo-home-table-play-link"
                icon={<PlayCircleOutlined />}
                aria-label="Voir les jeux créés"
                onClick={() => {
                  if (!row.published) {
                    message.warning("Publie la liste avant de jouer.");
                    return;
                  }
                  setPlayLauncher({ id: row.id, title: row.title || "Sans titre" });
                }}
              />
            </Tooltip>
            <Tooltip title="Dupliquer" placement="bottom">
              <Button
                type="text"
                icon={<CopyOutlined />}
                onClick={async () => {
                  try {
                    const created = await createList();
                    const updated = await patchList(created.id, {
                      title: `${row.title} (copie)`,
                      description: row.description,
                      subject: row.subject,
                      classe: row.classe,
                      annee: row.annee,
                      niveau: row.niveau,
                      tracks: row.tracks,
                      published: false,
                      entries: row.entries,
                      correctionRules: row.correctionRules,
                    });
                    setLists((prev) => [updated, ...prev]);
                    message.success("Dupliqué");
                  } catch (e) {
                    message.error(e instanceof Error ? e.message : String(e));
                  }
                }}
              />
            </Tooltip>
            <Tooltip title="Copier le lien" placement="bottom">
              <Button
                type="text"
                icon={<LinkOutlined />}
                onClick={async () => {
                  const url = `${window.location.origin}/swipe/${row.id}`;
                  setShareUrl(url);
                  setShareOpen(true);
                }}
              />
            </Tooltip>
            <Tooltip title="Exporter (JSON)" placement="bottom">
              <Button
                type="text"
                icon={<DownloadOutlined />}
                onClick={() => {
                  try {
                    downloadListAsJson(row);
                    message.success("Liste exportée");
                  } catch (e) {
                    message.error(e instanceof Error ? e.message : String(e));
                  }
                }}
              />
            </Tooltip>
            <Popconfirm
              title="Supprimer cette liste ?"
              placement="leftTop"
              overlayStyle={{ maxWidth: 260 }}
              okText="Supprimer"
              okButtonProps={{ danger: true }}
              cancelText="Annuler"
              onConfirm={async () => {
                try {
                  await deleteList(row.id);
                  setLists((prev) => prev.filter((x) => x.id !== row.id));
                  message.success("Supprimé");
                } catch (e) {
                  message.error(e instanceof Error ? e.message : String(e));
                }
              }}
            >
              <Tooltip title="Supprimer" placement="bottom">
                <Button danger type="text" icon={<DeleteOutlined />} />
              </Tooltip>
            </Popconfirm>
          </Space>
        ),
      },
    ],
    [nav, message],
  );

  return (
    <div className="lexigo-admin-catalog">
      <Breadcrumb
        className="lexigo-admin-catalog-breadcrumb"
        items={[
          {
            title: (
              <Link to={USER_HOME_PATH} aria-label="Accueil">
                <HomeOutlined />
              </Link>
            ),
          },
          { title: <Link to={ADMIN_HOME_PATH}>{SKOLIA_NAME}</Link> },
          { title: LEXIGO_NAME },
          { title: <span className="lexigo-admin-catalog-breadcrumb-current">Listes</span> },
        ]}
      />

      <header className="lexigo-admin-catalog-header">
        <div className="lexigo-admin-catalog-header-text">
          <Typography.Title level={2} style={{ margin: 0 }}>
            {LEXIGO_NAME}
          </Typography.Title>
          <Typography.Text type="secondary">
            Listes de vocabulaire — créez, importez et publiez pour le module {LEXIGO_NAME}.
          </Typography.Text>
        </div>
        <Space wrap className="lexigo-admin-catalog-actions">
          <Upload
            accept=".json,application/json"
            maxCount={1}
            showUploadList={false}
            disabled={busy}
            beforeUpload={(file) => {
              setBusy(true);
              void (async () => {
                try {
                  const imported = await importListFromJson(file);
                  setLists((prev) => [imported, ...prev]);
                  message.success("Liste importée");
                } catch (e) {
                  message.error(e instanceof Error ? e.message : String(e));
                } finally {
                  setBusy(false);
                }
              })();
              return false;
            }}
          >
            <Button icon={<UploadOutlined />} disabled={busy}>
              Importer
            </Button>
          </Upload>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            loading={busy}
            onClick={async () => {
              setBusy(true);
              try {
                const created = await createList();
                setLists((prev) => [created, ...prev]);
                nav(adminListEditPath(created.id));
              } catch (e) {
                message.error(e instanceof Error ? e.message : String(e));
              } finally {
                setBusy(false);
              }
            }}
          >
            Nouvelle liste
          </Button>
        </Space>
      </header>

      {lists.length > 0 ? (
        <div className="lexigo-admin-catalog-toolbar">
          <Input.Search
            allowClear
            placeholder="Rechercher (titre, matière, niveau, année…)"
            value={listSearch}
            onChange={(e) => setListSearch(e.target.value)}
            className="lexigo-admin-catalog-search"
          />
          <Typography.Text type="secondary" className="lexigo-admin-catalog-count">
            {filteredLists.length} / {lists.length} liste{lists.length > 1 ? "s" : ""}
          </Typography.Text>
        </div>
      ) : null}

      {!busy && lists.length === 0 ? (
        <Card className="lexigo-card lexigo-admin-catalog-section-card" bordered={false}>
          <Empty description="Aucune liste. Créez-en une ou importez un fichier JSON." />
        </Card>
      ) : (
        <>
          <section className="lexigo-admin-catalog-section" aria-labelledby="lexigo-admin-published-heading">
            <div className="lexigo-admin-catalog-section-head">
              <Typography.Title level={4} id="lexigo-admin-published-heading" style={{ margin: 0 }}>
                Publiées
              </Typography.Title>
              <Tag color="success">{publishedLists.length}</Tag>
            </div>
            <Card className="lexigo-card lexigo-admin-catalog-section-card lexigo-home-table-wrap" bordered={false}>
              {publishedLists.length === 0 ? (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="Aucune liste publiée pour l’instant."
                />
              ) : (
                <Table<VocabList>
                  rowKey="id"
                  loading={busy}
                  dataSource={publishedLists}
                  columns={columns}
                  pagination={{ pageSize: 10, hideOnSinglePage: true }}
                  scroll={{ x: 860 }}
                />
              )}
            </Card>
          </section>

          <section className="lexigo-admin-catalog-section" aria-labelledby="lexigo-admin-drafts-heading">
            <div className="lexigo-admin-catalog-section-head">
              <Typography.Title level={4} id="lexigo-admin-drafts-heading" style={{ margin: 0 }}>
                Brouillons
              </Typography.Title>
              <Tag>{draftLists.length}</Tag>
            </div>
            <Card className="lexigo-card lexigo-admin-catalog-section-card lexigo-home-table-wrap" bordered={false}>
              {draftLists.length === 0 ? (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="Aucun brouillon — toutes les listes sont publiées."
                />
              ) : (
                <Table<VocabList>
                  rowKey="id"
                  loading={busy}
                  dataSource={draftLists}
                  columns={columns}
                  pagination={{ pageSize: 10, hideOnSinglePage: true }}
                  scroll={{ x: 860 }}
                />
              )}
            </Card>
          </section>
        </>
      )}

      <AdminPlayLauncher
        listId={playLauncher?.id ?? ""}
        listTitle={playLauncher?.title ?? ""}
        open={Boolean(playLauncher)}
        onClose={() => setPlayLauncher(null)}
      />

      <Modal
        title="Partager le lien"
        open={shareOpen}
        onCancel={() => setShareOpen(false)}
        footer={[
          <Button key="close" onClick={() => setShareOpen(false)}>
            Fermer
          </Button>,
          <Button
            key="copy"
            type="primary"
            onClick={async () => {
              try {
                await window.navigator.clipboard.writeText(shareUrl);
                message.success("Lien copié");
              } catch {
                message.error("Impossible de copier");
              }
            }}
          >
            Copier le lien
          </Button>,
        ]}
      >
        <Space direction="vertical" size={12} style={{ display: "flex" }}>
          <Typography.Text type="secondary">Lien de jeu (Swipe)</Typography.Text>
          <Input value={shareUrl} readOnly onFocus={(e) => e.target.select()} />
          <div style={{ display: "flex", justifyContent: "center", paddingTop: 6 }}>
            <QRCode value={shareUrl || " "} size={260} />
          </div>
        </Space>
      </Modal>
    </div>
  );
}

