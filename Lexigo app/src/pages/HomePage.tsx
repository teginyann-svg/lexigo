import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  App,
  Button,
  Card,
  Empty,
  Flex,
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
  LinkOutlined,
  PlayCircleOutlined,
  PlusOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import type { VocabList } from "../api/types";
import { createList, deleteList, listLists, patchList } from "../api/lists";
import { adminListEditPath } from "../routes/appPaths";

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
    annee: typeof p.annee === "string" ? p.annee : "",
    niveau: typeof p.niveau === "string" ? p.niveau : "",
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

  const filteredLists = useMemo(() => {
    const qRaw = listSearch.trim();
    if (!qRaw) return lists;
    const normalize = (s: string) =>
      s
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    const q = normalize(qRaw);
    return lists.filter((l) => {
      const hay = normalize(
        `${l.title ?? ""} ${l.subject ?? ""} ${l.classe ?? ""} ${l.niveau ?? ""} ${l.annee ?? ""}`,
      );
      return hay.includes(q);
    });
  }, [lists, listSearch]);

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
        render: (_, row) => <Typography.Text>{row.annee || "—"}</Typography.Text>,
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
              <Link
                className="lexigo-home-table-play-link"
                to={
                  row.published
                    ? `/swipe/${encodeURIComponent(row.id)}`
                    : adminListEditPath(row.id)
                }
                aria-label="Voir les jeux créés"
                onClick={() => {
                  if (!row.published) {
                    message.warning("Publie la liste avant de jouer.");
                  }
                }}
              >
                <PlayCircleOutlined />
              </Link>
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
    <div className="lexigo-page-wrap">
      <Flex align="center" justify="space-between" gap={12} wrap>
        <div>
          <Typography.Title level={2} style={{ margin: 0 }}>
            Vocabulaires disponibles
          </Typography.Title>
          <Typography.Text type="secondary">Créez une liste puis importez vos mots (texte ou images).</Typography.Text>
        </div>
        <Space wrap>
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
      </Flex>

      <Card
        className="lexigo-card lexigo-home-table-wrap"
        style={{ marginTop: 16 }}
        title={lists.length > 0 ? `${filteredLists.length} / ${lists.length}` : null}
        extra={
          lists.length > 0 ? (
            <Input.Search
              allowClear
              placeholder="Rechercher (titre, matière, niveau, année…)"
              value={listSearch}
              onChange={(e) => setListSearch(e.target.value)}
              style={{ width: 320, maxWidth: "100%" }}
            />
          ) : null
        }
      >
        {!busy && lists.length === 0 ? (
          <Empty />
        ) : (
          <Table<VocabList>
            rowKey="id"
            loading={busy}
            dataSource={filteredLists}
            columns={columns}
            pagination={{ pageSize: 10 }}
            scroll={{ x: 860 }}
          />
        )}
      </Card>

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

