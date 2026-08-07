import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  App,
  Button,
  Card,
  Checkbox,
  Flex,
  Form,
  Input,
  Modal,
  Popconfirm,
  Radio,
  Space,
  Steps,
  Switch,
  Tag,
  Table,
  Tooltip,
  Upload,
  Typography,
} from "antd";
import type { StepsProps } from "antd";
import type { UploadFile } from "antd/es/upload/interface";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  LeftOutlined,
  InboxOutlined,
  LoadingOutlined,
  RightOutlined,
  SaveOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import type { CorrectionRules, VocabEntry, VocabList } from "../api/types";
import { getList, patchList } from "../api/lists";
import { ADMIN_HOME_PATH } from "../routes/appPaths";
import { parseSchoolYears, SCHOOL_YEAR_OPTIONS, serializeSchoolYears } from "../schoolYears";
import { parseTracks, PLAY_TRACK_OPTIONS, serializeTracks } from "../tracks";
import { useBreadcrumbOverride } from "../breadcrumbContext";

const SUBJECT_OPTIONS = ["Français", "Allemand", "Anglais", "Italien", "Latin", "Autre"] as const;
const NIVEAU_OPTIONS = ["VG 1", "VG 2", "VP", "G1", "G2", "G3"] as const;

function isLatinSubject(subject: string | undefined): boolean {
  return String(subject ?? "").trim() === "Latin";
}
const DEFAULT_CORRECTION_RULES = {
  trim: false,
  caseSensitive: false,
  ignoreAccents: false,
  ignorePunctuation: false,
  fuzzyMode: "exact" as const,
};

/**
 * Fusionne les règles pour sauvegarde : évite `{}` ou un objet partiel venu du Form (étapes démontées, preserve, etc.).
 */
function normalizeCorrectionRulesForSave(fromForm: unknown, fromList: CorrectionRules | undefined): CorrectionRules {
  const base: CorrectionRules = { ...DEFAULT_CORRECTION_RULES, ...(fromList ?? {}) };
  if (fromForm == null || typeof fromForm !== "object" || Array.isArray(fromForm)) {
    return base;
  }
  const o = fromForm as Record<string, unknown>;
  if (Object.keys(o).length === 0) {
    return base;
  }
  return { ...base, ...o } as CorrectionRules;
}

function serializeListSnapshot(v: VocabList): string {
  const rules = { ...DEFAULT_CORRECTION_RULES, ...(v.correctionRules ?? {}) };
  return JSON.stringify({
    title: String(v.title ?? ""),
    description: String(v.description ?? ""),
    subject: String(v.subject ?? ""),
    classe: String(v.classe ?? ""),
    annee: String(v.annee ?? ""),
    niveau: String(v.niveau ?? ""),
    tracks: String(v.tracks ?? ""),
    published: Boolean(v.published),
    correctionRules: rules,
    entries: v.entries,
  });
}

function tableCardTitle(entries: VocabEntry[]): string {
  const total = entries.length;
  const selected = entries.filter((e) => e.enabled !== false).length;
  return `Tableau (${total}) · ${selected} sélectionnée${selected === 1 ? "" : "s"}`;
}

function listEditColFit(className: string) {
  return {
    onHeaderCell: () => ({ className }),
    onCell: () => ({ className }),
  };
}

export function ListEditPage() {
  const { id } = useParams<{ id: string }>();
  const listId = useMemo(() => id ?? "", [id]);
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { setOverride } = useBreadcrumbOverride();

  const [list, setList] = useState<VocabList | null>(null);
  const listRef = useRef<VocabList | null>(null);
  /** Snapshot of last successful PATCH (or initial load) — used to skip no-op saves / ZIP export. */
  const lastSavedSnapshotRef = useRef<string>("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [form] = Form.useForm();
  const [activeStep, setActiveStep] = useState<0 | 1 | 2 | 3>(0);
  const [importText, setImportText] = useState("");
  const [manualImportStatus, setManualImportStatus] = useState<null | "queued" | "processing" | "ok" | "error">(null);
  const [manualImportNote, setManualImportNote] = useState<string>("");
  const processedUploadUidsRef = useRef<Set<string>>(new Set());
  const [uploadFileList, setUploadFileList] = useState<UploadFile[]>([]);
  const [uploadFileStatus, setUploadFileStatus] = useState<
    Record<string, "queued" | "processing" | "ok" | "empty" | "error">
  >({});
  const [uploadFileNote, setUploadFileNote] = useState<Record<string, string>>({});
  const [playShuffle, setPlayShuffle] = useState(false);
  const [tablePage, setTablePage] = useState(1);
  const [tablePageSize, setTablePageSize] = useState(25);
  const [entrySearch, setEntrySearch] = useState("");
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editEntryForm] = Form.useForm<{ source: string; translation: string; forms: string }>();

  const titleValue = String(form.getFieldValue("title") ?? "").trim();
  const watchedSubject = Form.useWatch("subject", form);
  const subjectValue = String(watchedSubject ?? list?.subject ?? "").trim();
  const showFormsColumn = isLatinSubject(subjectValue);
  const watchedAnnee = Form.useWatch("annee", form);
  const anneeYears = parseSchoolYears(watchedAnnee ?? list?.annee);
  const niveauValue = String(form.getFieldValue("niveau") ?? "").trim();
  const step0Valid =
    titleValue.length > 0 && subjectValue.length > 0 && anneeYears.length > 0 && niveauValue.length > 0;
  const step1Valid = (list?.entries?.length ?? 0) > 0;
  const maxStepAllowed: 0 | 1 | 2 | 3 = !step0Valid ? 0 : !step1Valid ? 1 : 3;

  const stepHelperText = useMemo(() => {
    if (activeStep === 0) {
      return (
        <>
          Renseigne le <strong>Titre</strong>, la <strong>Matière</strong>, le <strong>Niveau</strong> et au moins une <strong>Année</strong>, puis passe à l’étape suivante.
        </>
      );
    }
    if (activeStep === 1) {
      return <>Ajoute des mots par saisie ou collage dans la zone de texte. Ils seront ajoutés à la liste.</>;
    }
    if (activeStep === 2) {
      return <>Vérifie la liste, sélectionne des lignes, inverse si besoin, puis lance “Jouer”.</>;
    }
    return null;
  }, [activeStep]);

  useEffect(() => {
    setOverride((prev) => ({ ...prev, listEditTitle: titleValue || "Votre liste de vocabulaire" }));
    return () => setOverride((prev) => ({ ...prev, listEditTitle: undefined }));
  }, [setOverride, titleValue]);

  useEffect(() => {
    // Keep current page valid when data size changes.
    setTablePage(1);
  }, [list?.entries?.length]);

  useEffect(() => {
    setTablePage(1);
  }, [entrySearch]);

  const filteredEntries = useMemo(() => {
    const base = list?.entries ?? [];
    const qRaw = entrySearch.trim();
    if (!qRaw) return base;
    const normalize = (s: string) =>
      s
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    const q = normalize(qRaw);
    return base.filter((e) => {
      const hay = normalize(
        `${e.source ?? ""} ${e.translation ?? ""}${showFormsColumn ? ` ${e.forms ?? ""}` : ""}`,
      );
      return hay.includes(q);
    });
  }, [list?.entries, entrySearch, showFormsColumn]);

  async function assertStep0Valid(): Promise<boolean> {
    try {
      await form.validateFields(["title", "subject", "annee"]);
      return true;
    } catch {
      message.warning("Renseigne d’abord le Titre et la Matière.");
      return false;
    }
  }

  function mergeUploadFileLists(prev: UploadFile[], next: UploadFile[]): UploadFile[] {
    const map = new Map<string, UploadFile>();
    for (const f of prev) map.set(f.uid, f);
    for (const f of next) map.set(f.uid, f);
    return Array.from(map.values());
  }

  async function deleteEntry(entryId: string) {
    const base = listRef.current;
    if (!base) return;
    const nextEntries = base.entries.filter((e) => e.id !== entryId);
    listRef.current = { ...base, entries: nextEntries, updatedAt: Date.now() };
    setList(listRef.current);
    await save({ entries: nextEntries });
    message.success("Entrée supprimée");
  }

  async function setEntryEnabled(entryId: string, enabled: boolean) {
    const base = listRef.current;
    if (!base) return;
    const nextEntries = base.entries.map((e) => (e.id === entryId ? { ...e, enabled } : e));
    listRef.current = { ...base, entries: nextEntries, updatedAt: Date.now() };
    setList(listRef.current);
    await save({ entries: nextEntries });
  }

  async function setAllEntriesEnabled(enabled: boolean) {
    const base = listRef.current;
    if (!base || base.entries.length === 0) return;
    const nextEntries = base.entries.map((e) => ({ ...e, enabled }));
    listRef.current = { ...base, entries: nextEntries, updatedAt: Date.now() };
    setList(listRef.current);
    await save({ entries: nextEntries });
  }

  async function swapEntry(entryId: string) {
    const base = listRef.current;
    if (!base) return;
    const nextEntries = base.entries.map((e) => {
      if (e.id !== entryId) return e;
      return {
        ...e,
        source: e.translation ?? "",
        translation: e.source ?? "",
      };
    });
    listRef.current = { ...base, entries: nextEntries, updatedAt: Date.now() };
    setList(listRef.current);
    await save({ entries: nextEntries });
    message.success("Inversé");
  }

  async function swapAllEntries() {
    const base = listRef.current;
    if (!base || base.entries.length === 0) return;
    const nextEntries = base.entries.map((e) => ({
      ...e,
      source: e.translation ?? "",
      translation: e.source ?? "",
    }));
    listRef.current = { ...base, entries: nextEntries, updatedAt: Date.now() };
    setList(listRef.current);
    await save({ entries: nextEntries });
    message.success(
      nextEntries.length === 1 ? "Entrée inversée" : `${nextEntries.length} entrées inversées`,
    );
  }

  function openEditEntry(entry: VocabEntry) {
    setEditingEntryId(entry.id);
    editEntryForm.setFieldsValue({
      source: entry.source ?? "",
      translation: entry.translation ?? "",
      forms: entry.forms ?? "",
    });
  }

  async function submitEditEntry() {
    const base = listRef.current;
    if (!base) return;
    if (!editingEntryId) return;
    const values = await editEntryForm.validateFields();
    const nextEntries = base.entries.map((e) =>
      e.id === editingEntryId
        ? {
            ...e,
            source: String(values.source ?? ""),
            translation: String(values.translation ?? ""),
            forms: String(values.forms ?? ""),
          }
        : e,
    );
    listRef.current = { ...base, entries: nextEntries, updatedAt: Date.now() };
    setList(listRef.current);
    await save({ entries: nextEntries });
    setEditingEntryId(null);
    message.success("Modifié");
  }

  const entryTableColumns = useMemo(() => {
    const entries = list?.entries ?? [];
    const allVisible = entries.length > 0 && entries.every((e) => e.enabled !== false);
    const someVisible = entries.some((e) => e.enabled !== false);
    const someHidden = entries.some((e) => e.enabled === false);
    const headerIndeterminate = entries.length > 0 && someVisible && someHidden;

    const numCol = {
      title: "",
      key: "_n",
      ...listEditColFit("lexigo-list-edit-col-control"),
      render: (_: unknown, __: VocabEntry, index: number) => (
        <Typography.Text type="secondary">{index + 1}</Typography.Text>
      ),
    } as const;

    const enabledCol = {
      title: (
        <Tooltip title="Tout afficher ou tout masquer dans la liste jouable">
          <Checkbox
            aria-label="Tout activer ou tout désactiver les entrées pour la partie"
            checked={allVisible}
            indeterminate={headerIndeterminate}
            disabled={entries.length === 0}
            onChange={() => void setAllEntriesEnabled(!allVisible)}
          />
        </Tooltip>
      ),
      key: "_enabled",
      ...listEditColFit("lexigo-list-edit-col-control"),
      render: (_: unknown, record: VocabEntry) => (
        <Checkbox
          checked={record.enabled !== false}
          onChange={(e) => void setEntryEnabled(record.id, e.target.checked)}
        />
      ),
    } as const;

    const sourceCol = {
      title: "Source",
      dataIndex: "source",
      key: "source",
      ...listEditColFit("lexigo-list-edit-col-text"),
    } as const;
    const translationCol = {
      title: "Traduction",
      dataIndex: "translation",
      key: "translation",
      ...listEditColFit("lexigo-list-edit-col-text"),
    } as const;
    const formsCol = {
      title: "Forms",
      dataIndex: "forms",
      key: "forms",
      ...listEditColFit("lexigo-list-edit-col-forms"),
      render: (v: string) => (
        <Typography.Text type="secondary" style={{ whiteSpace: "pre-wrap" }}>
          {v}
        </Typography.Text>
      ),
    } as const;

    const swapCol = {
      title: "Inverser",
      key: "_swap",
      ...listEditColFit("lexigo-list-edit-col-control"),
      render: (_: unknown, record: VocabEntry) => (
        <Button
          type="text"
          icon={<SwapOutlined />}
          onClick={() => void swapEntry(record.id)}
          aria-label="Inverser Source / Traduction"
        />
      ),
    } as const;
    const actionsCol = {
      title: "",
      key: "_actions",
      ...listEditColFit("lexigo-list-edit-col-control"),
      render: (_: unknown, record: VocabEntry) => (
        <Space size={0}>
          <Button type="text" icon={<EditOutlined />} onClick={() => openEditEntry(record)} aria-label="Éditer l’entrée" />
          <Popconfirm
            placement="leftTop"
            title="Supprimer cette entrée ?"
            okText="Supprimer"
            cancelText="Annuler"
            okButtonProps={{ danger: true }}
            onConfirm={() => void deleteEntry(record.id)}
          >
            <Button type="text" danger icon={<DeleteOutlined />} aria-label="Supprimer l’entrée" />
          </Popconfirm>
        </Space>
      ),
    } as const;

    return [
      numCol,
      enabledCol,
      sourceCol,
      swapCol,
      translationCol,
      ...(showFormsColumn ? [formsCol] : []),
      actionsCol,
    ];
  }, [list, showFormsColumn]);

  const steps = useMemo(() => {
    const current = activeStep;
    const statusFor = (idx: number): NonNullable<StepsProps["items"]>[number]["status"] =>
      idx < current ? "finish" : idx === current ? "process" : "wait";
    return {
      current,
      items: [
        { title: "Infos", description: "Titre & classe", status: statusFor(0) },
        { title: "Entrées", description: "Création", status: statusFor(1) },
        { title: "Tableau", description: "Vérifier", status: statusFor(2) },
        { title: "Règles", description: "Correction", status: statusFor(3) },
      ],
    };
  }, [activeStep]);

  useEffect(() => {
    if (!listId) return;
    // New list page → allow re-processing new uploads.
    processedUploadUidsRef.current = new Set();
    setUploadFileList([]);
    setUploadFileStatus({});
    setUploadFileNote({});
    setError(null);
    setList(null);
    lastSavedSnapshotRef.current = "";
    void (async () => {
      try {
        const loaded = await getList(listId);
        const normalized = {
          ...loaded,
          correctionRules: { ...DEFAULT_CORRECTION_RULES, ...(loaded.correctionRules ?? {}) },
        };
        listRef.current = normalized;
        setList(normalized);
        form.setFieldsValue({
          ...normalized,
          annee: parseSchoolYears(normalized.annee),
          tracks: parseTracks(normalized.tracks),
        });
        lastSavedSnapshotRef.current = serializeListSnapshot(normalized);
        setActiveStep(0);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        setError(msg);
        message.error(`Impossible de charger la liste — ${msg}`, 10);
      }
    })();
    // Ne pas dépendre de `form` : une nouvelle instance pourrait relancer le chargement,
    // remettre l’étape à 0 et écraser les règles non encore revues côté UI.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- recharger uniquement quand l’id change
  }, [listId]);

  /** Garde `listRef` aligné sur l’état affiché : import / entrées lisent `listRef` et sinon écraseraient les règles en cours. */
  function commitList(next: VocabList): void {
    listRef.current = next;
    setList(next);
  }

  async function save(patch: Parameters<typeof patchList>[1]): Promise<VocabList | null> {
    if (!listId) return null;
    setBusy(true);
    setError(null);
    try {
      const updated = await patchList(listId, patch);
      commitList(updated);
      form.setFieldsValue({
        ...updated,
        annee: parseSchoolYears(updated.annee),
        tracks: parseTracks(updated.tracks),
      });
      lastSavedSnapshotRef.current = serializeListSnapshot(updated);
      return updated;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg);
      message.error(
        `Enregistrement impossible — ${msg}. Vérifie que l’API tourne (terminal : npm run server:dev, port 3001).`,
        10,
      );
      return null;
    } finally {
      setBusy(false);
    }
  }

  type SaveAllOutcome = "validation_failed" | "failed" | "noop" | "saved";

  async function onSaveAll(opts?: { silentNoop?: boolean }): Promise<SaveAllOutcome> {
    if (!list) return "failed";
    if (!step0Valid || !step1Valid) {
      message.warning("Complète d’abord les étapes précédentes avant d’enregistrer.");
      return "validation_failed";
    }
    const values = form.getFieldsValue() as Partial<VocabList>;
    const draft: VocabList = {
      ...list,
      title: values.title ?? list.title,
      description: values.description ?? list.description,
      subject: values.subject ?? list.subject,
      classe: values.classe ?? list.classe,
      annee: serializeSchoolYears(values.annee ?? list.annee),
      niveau: values.niveau ?? list.niveau,
      tracks: serializeTracks(values.tracks ?? list.tracks),
      correctionRules: normalizeCorrectionRulesForSave(values.correctionRules, list.correctionRules),
      published: Boolean(values.published ?? list.published),
      entries: list.entries,
    };
    const draftSnap = serializeListSnapshot(draft);
    if (draftSnap === lastSavedSnapshotRef.current) {
      if (!opts?.silentNoop) message.info("Aucune modification à enregistrer.");
      return "noop";
    }
    const updated = await save({
      title: draft.title,
      description: draft.description,
      subject: draft.subject,
      classe: draft.classe,
      annee: draft.annee,
      niveau: draft.niveau,
      tracks: draft.tracks,
      correctionRules: draft.correctionRules,
      published: draft.published,
      entries: draft.entries,
    });
    if (!updated) {
      message.error("Échec de la sauvegarde");
      return "failed";
    }
    message.success("Enregistré");
    return "saved";
  }

  // Cmd+Y export is handled globally in App; list saving stays explicit (Terminer / inline actions).

  function normalizeTextToEntries(text: string): VocabEntry[] {
    // Paragraph-based: entries separated by blank lines.
    const rawBlocks = text
      .split(/\r?\n\s*\r?\n/g)
      .map((b) => b.trim())
      .filter(Boolean)
      .map((b) => b.replace(/\r?\n+/g, " ").trim());

    // Convenience: if user pasted one-per-line (no blank lines), treat each line as a block.
    const blocks =
      rawBlocks.length === 1 && /\r?\n/.test(text)
        ? text
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean)
        : rawBlocks;

    return blocks.map((line) => {
      let parts: string[] = [];
      if (line.includes("\t")) parts = line.split("\t");
      else if (line.includes(";")) parts = line.split(";");
      else if (line.includes("=")) parts = line.split("=");
      else if (line.includes("->")) parts = line.split("->");
      else if (line.includes(":")) parts = line.split(":");
      else parts = [line];

      const [sourceRaw, translationRaw, formsRaw] = parts.map((p) => p.trim());
      return {
        id: crypto.randomUUID(),
        source: sourceRaw ?? "",
        translation: translationRaw ?? "",
        forms: formsRaw ?? "",
        enabled: false,
      };
    });
  }

  function normalizePdfTextToEntries(text: string): VocabEntry[] {
    // PDF extracted text is often line-based (with page separators and hard wraps).
    // For best recall, treat each non-empty line as a potential entry.
    const lines = text
      .split(/\r?\n/g)
      .map((l) => l.trim())
      .filter(Boolean)
      .filter((l) => !/^--\s*\d+\s+of\s+\d+\s*--$/i.test(l));

    return lines.map((line) => {
      let parts: string[] = [];
      if (line.includes("\t")) parts = line.split("\t");
      else if (line.includes(";")) parts = line.split(";");
      else if (line.includes("=")) parts = line.split("=");
      else if (line.includes("->")) parts = line.split("->");
      else if (line.includes(":")) parts = line.split(":");
      else if (/\s{2,}/.test(line)) parts = line.split(/\s{2,}/);
      else {
        // Heuristic for common FR → DE lists without delimiter:
        // "la famille die Eltern" => source: "la famille", translation: "die Eltern"
        const m = line.match(/\s+(der|die|das|den|dem|des|ein|eine|einen|einem|eines)\s+/i);
        if (m && typeof m.index === "number") {
          const left = line.slice(0, m.index).trim();
          const right = line.slice(m.index + 1).trim();
          parts = [left, right];
        } else {
          parts = [line];
        }
      }

      const [sourceRaw, translationRaw, formsRaw] = parts.map((p) => p.trim());
      return {
        id: crypto.randomUUID(),
        source: sourceRaw ?? "",
        translation: translationRaw ?? "",
        forms: formsRaw ?? "",
        enabled: false,
      };
    });
  }

  async function importEntries(nextEntries: VocabEntry[], mode: "replace" | "append" = "replace") {
    const base = listRef.current;
    if (!base) return;
    const cleaned = nextEntries
      .filter((e) => e.source || e.translation || e.forms)
      .map((e) => ({ ...e, enabled: e.enabled ?? false }));
    if (mode === "append") {
      // Strict dedupe against existing entries to avoid accidental double-imports
      // (e.g. re-uploading the same files). We keep duplicates *within* the same batch.
      const keyOf = (e: VocabEntry) => `${e.source}||${e.forms ?? ""}||${e.translation}`;
      const existing = new Set(base.entries.map(keyOf));
      const toAdd = cleaned.filter((e) => !existing.has(keyOf(e)));
      const skipped = cleaned.length - toAdd.length;

      const entries = [...base.entries, ...toAdd];
      const optimistic = { ...base, entries, updatedAt: Date.now() };
      listRef.current = optimistic;
      setList(optimistic);
      await save({ entries });
      message.open({
        type: "success",
        content: `${entries.length} entrée(s) (après ajout de +${toAdd.length})${
          skipped ? ` • ${skipped} doublon(s) ignoré(s)` : ""
        }`,
        duration: 6,
      });
      return;
    }

    const keyOf = (e: VocabEntry) => `${e.source}||${e.forms ?? ""}||${e.translation}`;
    const merged = cleaned;

    const seen = new Set<string>();
    const entries: VocabEntry[] = [];
    let duplicates = 0;
    for (const e of merged) {
      const k = keyOf(e);
      if (seen.has(k)) {
        duplicates++;
        continue;
      }
      seen.add(k);
      entries.push(e);
    }

    const optimistic = { ...base, entries, updatedAt: Date.now() };
    listRef.current = optimistic;
    setList(optimistic);
    await save({ entries });
    message.open({
      type: "success",
      content: `${entries.length} entrée(s) importée(s)${duplicates ? ` • ${duplicates} doublon(s) ignoré(s)` : ""}`,
      duration: 6,
    });
  }

  async function importManualText() {
    const raw = importText;
    const trimmed = raw.trim();
    if (!trimmed) return;
    setManualImportStatus("processing");
    setManualImportNote("Import en cours…");
    try {
      const parsed = normalizeTextToEntries(raw);
      const cleaned = parsed.filter((e) => e.source || e.translation || e.forms);
      await importEntries(cleaned, "append");
      setManualImportStatus("ok");
      setManualImportNote(`Import manuel: +${cleaned.length}`);
    } catch (e) {
      setManualImportStatus("error");
      setManualImportNote(e instanceof Error ? e.message : String(e));
      throw e;
    }
  }

  if (!listId) {
    return (
      <div className="lexigo-page-wrap">
        <Typography.Text type="danger">Id de liste manquant.</Typography.Text>
        <div style={{ marginTop: 8 }}>
          <Link to={ADMIN_HOME_PATH}>Retour</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="lexigo-page-wrap">
      <Modal
        open={editingEntryId !== null}
        title="Éditer l’entrée"
        okText="Enregistrer"
        cancelText="Annuler"
        onCancel={() => setEditingEntryId(null)}
        onOk={() => void submitEditEntry()}
        destroyOnClose
      >
        <Form form={editEntryForm} layout="vertical">
          <Form.Item name="source" label="Source" rules={[{ required: true, message: "Source requise" }]}>
            <Input placeholder="Source" />
          </Form.Item>
          <Form.Item name="translation" label="Traduction">
            <Input placeholder="Traduction" />
          </Form.Item>
          {showFormsColumn ? (
            <Form.Item name="forms" label="Forms">
              <Input placeholder="Forms" />
            </Form.Item>
          ) : null}
        </Form>
      </Modal>

      <Flex align="flex-start" justify="space-between" gap={12} wrap>
        <div>
          <Typography.Title level={2} style={{ margin: 0 }}>
            {titleValue || "Votre liste de vocabulaire"}
          </Typography.Title>
          {stepHelperText ? (
            <div style={{ marginTop: 2 }}>
              <Typography.Text type="secondary">{stepHelperText}</Typography.Text>
            </div>
          ) : null}
          <div style={{ marginTop: 6 }}>
            {/* actions moved to top bar / elsewhere */}
          </div>
        </div>
      </Flex>

      <div className="lexigo-list-edit-steps">
        <Steps
          current={steps.current}
          labelPlacement="vertical"
          items={steps.items}
          onChange={(next) => {
            const n = next as 0 | 1 | 2 | 3;
            if (n <= activeStep) {
              setActiveStep(n);
              return;
            }
            void (async () => {
              if (activeStep === 0) {
                const ok = await assertStep0Valid();
                if (!ok) return;
              }
              if (n > maxStepAllowed) {
                message.warning("Complète l’étape précédente avant de passer à la suite.");
                return;
              }
              setActiveStep(n);
            })();
          }}
        />
      </div>

      {error ? (
        <Alert
          type="error"
          showIcon
          closable
          onClose={() => setError(null)}
          message="Enregistrement impossible"
          description={error}
          style={{ marginTop: 12 }}
        />
      ) : null}

      {list === null ? (
        <div style={{ marginTop: 16 }}>
          <Typography.Text type="secondary">Chargement…</Typography.Text>
        </div>
      ) : (
        <Space direction="vertical" size={16} style={{ marginTop: 16, display: "flex" }}>
          {steps.current === 0 ? (
            <Card
              className="lexigo-card"
              title="Infos"
              extra={
                <Space size={8} align="center">
                  <Typography.Text type="secondary">Publié</Typography.Text>
                  <Switch
                    size="small"
                    checked={Boolean(form.getFieldValue("published"))}
                    disabled={busy}
                    onChange={(checked) => {
                      const base = listRef.current;
                      if (!base) return;
                      form.setFieldValue("published", checked);
                      commitList({ ...base, published: checked });
                      void save({ published: checked });
                    }}
                  />
                </Space>
              }
              styles={{ body: { paddingTop: 8 } }}
            >
              <Form
                form={form}
                layout="vertical"
                initialValues={{
                  ...list,
                  annee: parseSchoolYears(list.annee),
                  tracks: parseTracks(list.tracks),
                }}
                preserve
                className="lexigo-list-edit-form"
              >
                <Flex gap={12} wrap>
                  <Form.Item
                    label="Titre"
                    name="title"
                    rules={[{ required: true, message: "Titre obligatoire" }]}
                    style={{ flex: "1 1 calc(50% - 6px)", minWidth: 260 }}
                  >
                    <Input onBlur={() => void save({ title: form.getFieldValue("title") })} disabled={busy} />
                  </Form.Item>
                  <Form.Item
                    label="Matière"
                    name="subject"
                    rules={[{ required: true, message: "Matière obligatoire" }]}
                    style={{ flex: "1 1 100%", minWidth: 260 }}
                  >
                    <Radio.Group
                      className="lexigo-list-edit-radio-group"
                      disabled={busy}
                      optionType="button"
                      options={SUBJECT_OPTIONS.map((s) => ({ value: s, label: s }))}
                      onChange={(e) => void save({ subject: String(e.target.value ?? "") })}
                    />
                  </Form.Item>
                </Flex>
                <Flex gap={12} wrap>
                  <Form.Item
                    label="Niveau"
                    name="niveau"
                    rules={[{ required: true, message: "Niveau obligatoire" }]}
                    style={{ flex: "1 1 100%", minWidth: 220 }}
                  >
                    <Radio.Group
                      className="lexigo-list-edit-radio-group"
                      disabled={busy}
                      optionType="button"
                      options={NIVEAU_OPTIONS.map((v) => ({ value: v, label: v }))}
                      onChange={(e) => void save({ niveau: String(e.target.value ?? "") })}
                    />
                  </Form.Item>
                  <Form.Item
                    label="Année(s)"
                    name="annee"
                    extra="Tu peux cocher plusieurs années si la liste s’applique à plusieurs classes."
                    rules={[
                      {
                        validator: (_, value) =>
                          parseSchoolYears(value).length > 0
                            ? Promise.resolve()
                            : Promise.reject(new Error("Au moins une année obligatoire")),
                      },
                    ]}
                    style={{ flex: "1 1 100%", minWidth: 220 }}
                  >
                    <Checkbox.Group
                      className="lexigo-list-edit-checkbox-group"
                      disabled={busy}
                      options={SCHOOL_YEAR_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                      onChange={(checked) => void save({ annee: serializeSchoolYears(checked) })}
                    />
                  </Form.Item>
                  <Form.Item
                    label="Filières (défaut liste)"
                    name="tracks"
                    extra="Filière par défaut pour la liste. Vide = VG1, VG2 et VP au jeu."
                    style={{ flex: "1 1 100%", minWidth: 220 }}
                  >
                    <Checkbox.Group
                      className="lexigo-list-edit-checkbox-group"
                      disabled={busy}
                      options={PLAY_TRACK_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                      onChange={(checked) => void save({ tracks: serializeTracks(checked) })}
                    />
                  </Form.Item>
                  <Form.Item label="Classe" name="classe" style={{ flex: "1 1 calc(33.333% - 8px)", minWidth: 220 }}>
                    <Input placeholder="ex: 6A" onBlur={() => void save({ classe: form.getFieldValue("classe") })} disabled={busy} />
                  </Form.Item>
                </Flex>
              </Form>
            </Card>
          ) : null}

          {steps.current === 1 ? (
            <Card className="lexigo-card" title={`Entrées (${list.entries.length})`}>
              <Space direction="vertical" size={12} style={{ display: "flex" }}>
                <Flex gap={16} align="flex-start" className="lexigo-list-edit-import-row">
                  <div className="lexigo-list-edit-import-col">
                    <div className="lexigo-list-edit-import-dragger-wrap">
                    <Upload.Dragger
                      multiple
                      accept=".txt,.csv,.tsv,.json,.pdf"
                      fileList={uploadFileList}
                      showUploadList={false}
                      onRemove={(file) => {
                        setUploadFileList((prev) => prev.filter((f) => f.uid !== file.uid));
                        setUploadFileStatus((s) => {
                          const next = { ...s };
                          delete next[file.uid];
                          return next;
                        });
                        setUploadFileNote((n) => {
                          const next = { ...n };
                          delete next[file.uid];
                          return next;
                        });
                        return true;
                      }}
                      customRequest={({ onSuccess }) => queueMicrotask(() => onSuccess?.("ok"))}
                      onChange={async (info) => {
                        // Keep a visible list of dropped files (some browsers/flows report partial fileList).
                        setUploadFileList((prev) => {
                          const incoming = Array.isArray(info.fileList) ? info.fileList : [];
                          const single = info.file ? [info.file] : [];
                          return mergeUploadFileLists(prev, mergeUploadFileLists(incoming, single));
                        });

                        let lastNonImageUid: string | undefined = undefined;
                        try {
                          const candidates = (info.fileList ?? [])
                            .map((f) => ({
                              uid: f.uid,
                              file: f.originFileObj as File | undefined,
                            }))
                            .filter((x) => Boolean(x.uid) && Boolean(x.file)) as { uid: string; file: File }[];

                          const fresh = candidates.filter((x) => !processedUploadUidsRef.current.has(x.uid));
                          if (fresh.length === 0) return;
                          fresh.forEach((x) => processedUploadUidsRef.current.add(x.uid));

                          // Ensure the right panel always lists newly dropped files
                          // even if AntD doesn't include them in `info.fileList` (browser-dependent).
                          setUploadFileList((prev) => {
                            const synthetic: UploadFile[] = fresh.map((x) => ({
                              uid: x.uid,
                              name: x.file.name,
                              type: x.file.type,
                              status: "done",
                            }));
                            return mergeUploadFileLists(prev, synthetic);
                          });

                          setUploadFileStatus((s) => {
                            const next = { ...s };
                            for (const f of fresh) next[f.uid] = "queued";
                            return next;
                          });
                          setUploadFileNote((n) => {
                            const next = { ...n };
                            for (const f of fresh) next[f.uid] = "";
                            return next;
                          });

                          const images = fresh.filter((x) => x.file.type?.startsWith("image/"));
                          const nonImages = fresh.filter((x) => !x.file.type?.startsWith("image/"));

                          if (images.length > 0) {
                            message.warning(
                              "Les fichiers image ne sont pas importés ici. Utilise ton outil de reconnaissance, puis colle le texte ou importe un fichier TXT/CSV/JSON.",
                            );
                            setUploadFileStatus((s) => {
                              const next = { ...s };
                              for (const x of images) next[x.uid] = "error";
                              return next;
                            });
                            setUploadFileNote((n) => {
                              const next = { ...n };
                              for (const x of images) next[x.uid] = "Image : import non pris en charge";
                              return next;
                            });
                          }

                          if (nonImages.length === 0) return;
                          if (nonImages.length > 1) {
                            message.error("Import fichier: 1 seul fichier à la fois (TXT/CSV/TSV/JSON).");
                            return;
                          }

                          const current = nonImages[0].file;
                          const currentUid = nonImages[0].uid;
                          lastNonImageUid = currentUid;
                          setUploadFileStatus((s) => ({ ...s, [currentUid]: "processing" }));
                          if (current.name.toLowerCase().endsWith(".pdf")) {
                        const fd = new FormData();
                        fd.append("file", current);
                        const res = await fetch("/api/pdf/extract", { method: "POST", body: fd });
                        if (!res.ok) {
                          const t = await res.text().catch(() => "");
                          if (res.status === 422) {
                            message.warning(
                              "PDF scanné détecté : aucun texte sélectionnable. Ajoute les entrées à la main ou passe par un OCR externe, puis importe un fichier texte.",
                            );
                            setUploadFileNote((n) => ({ ...n, [currentUid]: "PDF scanné: pas de texte détectable" }));
                          } else {
                            message.error(`PDF: ${res.status} ${res.statusText}${t ? ` — ${t}` : ""}`);
                                setUploadFileNote((n) => ({ ...n, [currentUid]: `PDF: ${res.status} ${res.statusText}` }));
                          }
                          setUploadFileStatus((s) => ({ ...s, [currentUid]: "error" }));
                          return;
                        }
                        const data = (await res.json()) as { text: string };
                        await importEntries(normalizePdfTextToEntries(data.text), "append");
                        setUploadFileStatus((s) => ({ ...s, [currentUid]: "ok" }));
                            setUploadFileNote((n) => ({ ...n, [currentUid]: "PDF importé" }));
                            return;
                          }
                          const text = await current.text();

                          if (current.name.toLowerCase().endsWith(".json")) {
                            const parsed = JSON.parse(text) as unknown;
                            if (Array.isArray(parsed)) {
                              await importEntries(
                                parsed.map((e: any) => ({
                                  id: crypto.randomUUID(),
                                  source: String(e?.source ?? ""),
                                  translation: String(e?.translation ?? ""),
                                  forms: String(e?.forms ?? ""),
                                  enabled: e?.enabled ?? false,
                                })),
                                "append",
                              );
                            } else if (parsed && typeof parsed === "object" && Array.isArray((parsed as any).entries)) {
                              await importEntries(
                                (parsed as any).entries.map((e: any) => ({
                                  id: crypto.randomUUID(),
                                  source: String(e?.source ?? ""),
                                  translation: String(e?.translation ?? ""),
                                  forms: String(e?.forms ?? ""),
                                  enabled: e?.enabled ?? false,
                                })),
                                "append",
                              );
                            } else {
                              message.error("JSON non reconnu. Attendu: [{source,translation,forms}]");
                            }
                            setUploadFileStatus((s) => ({ ...s, [currentUid]: "ok" }));
                            setUploadFileNote((n) => ({ ...n, [currentUid]: "Import JSON" }));
                            return;
                          }

                          await importEntries(normalizeTextToEntries(text), "append");
                          setUploadFileStatus((s) => ({ ...s, [currentUid]: "ok" }));
                          setUploadFileNote((n) => ({ ...n, [currentUid]: "Import texte" }));
                        } catch (e) {
                          message.error(e instanceof Error ? e.message : String(e));
                          if (lastNonImageUid) {
                            const uid = lastNonImageUid;
                            setUploadFileStatus((s) => ({ ...s, [uid]: "error" }));
                            setUploadFileNote((n) => ({ ...n, [uid]: e instanceof Error ? e.message : String(e) }));
                          }
                        }
                      }}
                      disabled
                    >
                      <p className="ant-upload-drag-icon">
                        <InboxOutlined className="lexigo-list-edit-import-dragger-icon" />
                      </p>
                      <p className="ant-upload-text lexigo-list-edit-import-dragger-title">Import par fichier désactivé</p>
                      <p className="lexigo-list-edit-import-dragger-version">Désactivé dans cette version de l’app.</p>
                      <p className="ant-upload-hint">
                        Utilise la zone de texte ci-dessous pour coller ou saisir les entrées (ex.{" "}
                        <code>Source = traduction</code>).
                      </p>
                    </Upload.Dragger>
                    </div>
                  </div>

                  <div className="lexigo-list-edit-import-col">
                    <Card size="small" title="Fichiers uploadés" styles={{ body: { padding: 12 } }}>
                      {uploadFileList.length === 0 && !importText.trim() && !manualImportStatus ? (
                        <Typography.Text type="secondary">Aucun fichier(s).</Typography.Text>
                      ) : (
                        <Space direction="vertical" size={10} style={{ display: "flex" }}>
                          {(importText.trim() || manualImportStatus) ? (() => {
                            const st = manualImportStatus ?? "queued";
                            const note = manualImportNote || (importText.trim() ? "Prêt à importer (saisie manuelle)" : "");
                            const color =
                              st === "ok"
                                ? "green"
                                : st === "processing"
                                  ? "blue"
                                  : st === "error"
                                    ? "red"
                                    : "default";
                            const icon =
                              st === "ok" ? (
                                <CheckCircleOutlined style={{ color: "#00C875" }} />
                              ) : st === "processing" ? (
                                <LoadingOutlined style={{ color: "#579BFC" }} />
                              ) : st === "error" ? (
                                <CloseCircleOutlined style={{ color: "#E2445C" }} />
                              ) : (
                                <ExclamationCircleOutlined style={{ color: "#C3C6D4" }} />
                              );

                            return (
                              <Flex align="center" justify="space-between" gap={10}>
                                <Space size={8}>
                                  <FileTextOutlined style={{ color: "#676879" }} />
                                  {icon}
                                  <Typography.Text ellipsis style={{ maxWidth: 170 }}>
                                    Saisie manuelle
                                  </Typography.Text>
                                </Space>
                                <Tooltip title={note || undefined}>
                                  <Tag color={color}>{st}</Tag>
                                </Tooltip>
                              </Flex>
                            );
                          })() : null}
                          {uploadFileList
                            .map((f) => {
                              const st = uploadFileStatus[f.uid] ?? "queued";
                              const note = uploadFileNote[f.uid] ?? "";
                              const color =
                                st === "ok"
                                  ? "green"
                                  : st === "processing"
                                    ? "blue"
                                    : st === "empty"
                                      ? "gold"
                                      : st === "error"
                                        ? "red"
                                        : "default";
                              const typeIcon = <FileTextOutlined style={{ color: "#676879" }} />;
                              const icon =
                                st === "ok" ? (
                                  <CheckCircleOutlined style={{ color: "#00C875" }} />
                                ) : st === "processing" ? (
                                  <LoadingOutlined style={{ color: "#579BFC" }} />
                                ) : st === "empty" ? (
                                  <ExclamationCircleOutlined style={{ color: "#FDAB3D" }} />
                                ) : st === "error" ? (
                                  <CloseCircleOutlined style={{ color: "#E2445C" }} />
                                ) : (
                                  <ExclamationCircleOutlined style={{ color: "#C3C6D4" }} />
                                );
                              return (
                                <Flex key={f.uid} align="center" justify="space-between" gap={10}>
                                  <Space size={8}>
                                    {typeIcon}
                                    {icon}
                                    <Typography.Text ellipsis style={{ maxWidth: 170 }}>
                                      {String(f.name ?? "image")}
                                    </Typography.Text>
                                  </Space>
                                  <Tooltip title={note || undefined}>
                                    <Tag color={color}>{st}</Tag>
                                  </Tooltip>
                                </Flex>
                              );
                            })}
                        </Space>
                      )}
                    </Card>
                  </div>
                </Flex>

                <Typography.Text type="secondary">
                  Tu peux aussi ajouter tes propres mots ou phrases (une par ligne). Format: <code>Source = traduction</code>.
                </Typography.Text>
                <Input.TextArea
                  value={importText}
                  rows={6}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder={"bonjour = hello\n\nau revoir = goodbye\n\nmanger = eat\n..."}
                  disabled={busy}
                />
                <Flex justify="flex-end" gap={8}>
                  <Button onClick={() => setImportText("")} disabled={busy}>
                    Effacer
                  </Button>
                  <Button
                    type="primary"
                    onClick={() => void importManualText()}
                    disabled={busy || importText.trim().length === 0}
                  >
                    Importer
                  </Button>
                </Flex>
              </Space>
            </Card>
          ) : null}

          {steps.current === 2 ? (
            <Card
              className="lexigo-card"
              title={tableCardTitle(list.entries)}
              extra={
                <Space wrap align="center">
                  <Popconfirm
                    title="Inverser Source et Traduction pour toutes les entrées ?"
                    okText="Tout inverser"
                    cancelText="Annuler"
                    disabled={list.entries.length === 0 || busy}
                    onConfirm={() => void swapAllEntries()}
                  >
                    <Button
                      icon={<SwapOutlined />}
                      disabled={list.entries.length === 0 || busy}
                    >
                      Tout inverser
                    </Button>
                  </Popconfirm>
                  <Input.Search
                    allowClear
                    placeholder="Rechercher une entrée…"
                    value={entrySearch}
                    onChange={(e) => setEntrySearch(e.target.value)}
                    className="lexigo-list-edit-table-search"
                  />
                </Space>
              }
            >
              <Table<VocabEntry>
                className="lexigo-list-edit-entries-table"
                tableLayout="auto"
                rowKey="id"
                pagination={{
                  current: tablePage,
                  pageSize: tablePageSize,
                  showSizeChanger: true,
                  pageSizeOptions: [10, 25, 50, 100],
                  onChange: (page, pageSize) => {
                    setTablePage(page);
                    setTablePageSize(pageSize);
                  },
                }}
                dataSource={filteredEntries}
                columns={entryTableColumns}
              />
            </Card>
          ) : null}

          {steps.current === 3 ? (
            <Card
              className="lexigo-card"
              title="Règles de correction"
              extra={
                <Button
                  type="text"
                  onClick={() => {
                    const base = listRef.current;
                    if (!base) return;
                    const next = { ...DEFAULT_CORRECTION_RULES };
                    commitList({ ...base, correctionRules: next });
                    void save({ correctionRules: next });
                    message.success("Règles réinitialisées");
                  }}
                >
                  Réinitialiser
                </Button>
              }
            >
              <div>
                <Space direction="vertical" size={12} style={{ display: "flex" }}>
                  <Flex justify="space-between" align="center">
                    <div>
                      <Typography.Text strong>Ignorer les espaces</Typography.Text>
                      <div>
                        <Typography.Text type="secondary">Trim début/fin avant comparaison</Typography.Text>
                      </div>
                    </div>
                    <Switch
                      checked={Boolean((list.correctionRules ?? DEFAULT_CORRECTION_RULES).trim)}
                      onChange={(checked) => {
                        const base = listRef.current;
                        if (!base) return;
                        const next = {
                          ...(base.correctionRules ?? DEFAULT_CORRECTION_RULES),
                          trim: checked,
                        };
                        commitList({ ...base, correctionRules: next });
                        void save({ correctionRules: next });
                      }}
                    />
                  </Flex>

                  <Flex justify="space-between" align="center">
                    <div>
                      <Typography.Text strong>Ignorer la ponctuation</Typography.Text>
                      <div>
                        <Typography.Text type="secondary">
                          Points, virgules, guillemets… ignorés pour la comparaison
                        </Typography.Text>
                      </div>
                    </div>
                    <Switch
                      checked={Boolean((list.correctionRules ?? DEFAULT_CORRECTION_RULES).ignorePunctuation)}
                      onChange={(checked) => {
                        const base = listRef.current;
                        if (!base) return;
                        const next = {
                          ...(base.correctionRules ?? DEFAULT_CORRECTION_RULES),
                          ignorePunctuation: checked,
                        };
                        commitList({ ...base, correctionRules: next });
                        void save({ correctionRules: next });
                      }}
                    />
                  </Flex>

                  <Flex justify="space-between" align="center">
                    <div>
                      <Typography.Text strong>Ignorer majuscules / minuscules</Typography.Text>
                      <div>
                        <Typography.Text type="secondary">
                          Activé : « Maison » et « maison » comptent pareil. Désactivé : majuscules/minuscules comptent.
                        </Typography.Text>
                      </div>
                    </div>
                    <Switch
                      checked={!Boolean((list.correctionRules ?? DEFAULT_CORRECTION_RULES).caseSensitive)}
                      onChange={(checked) => {
                        const base = listRef.current;
                        if (!base) return;
                        const next = {
                          ...(base.correctionRules ?? DEFAULT_CORRECTION_RULES),
                          caseSensitive: !checked,
                        };
                        commitList({ ...base, correctionRules: next });
                        void save({ correctionRules: next });
                      }}
                    />
                  </Flex>

                  <Flex justify="space-between" align="center">
                    <div>
                      <Typography.Text strong>Ignorer les accents</Typography.Text>
                      <div>
                        <Typography.Text type="secondary">
                          Diacritiques (FR / IT / DE / EN / latin) ; ligatures œ, æ ; allemand ß = ss
                        </Typography.Text>
                      </div>
                    </div>
                    <Switch
                      checked={Boolean((list.correctionRules ?? DEFAULT_CORRECTION_RULES).ignoreAccents)}
                      onChange={(checked) => {
                        const base = listRef.current;
                        if (!base) return;
                        const next = {
                          ...(base.correctionRules ?? DEFAULT_CORRECTION_RULES),
                          ignoreAccents: checked,
                        };
                        commitList({ ...base, correctionRules: next });
                        void save({ correctionRules: next });
                      }}
                    />
                  </Flex>

                  <Flex justify="space-between" align="center">
                    <div>
                      <Typography.Text strong>Tolérance 10%</Typography.Text>
                      <div>
                        <Typography.Text type="secondary">Accepte jusqu’à ~10% de fautes (mots courts)</Typography.Text>
                      </div>
                    </div>
                    <Switch
                      checked={((list.correctionRules ?? DEFAULT_CORRECTION_RULES).fuzzyMode ?? "exact") === "lev10"}
                      onChange={(checked) => {
                        const base = listRef.current;
                        if (!base) return;
                        const next = {
                          ...(base.correctionRules ?? DEFAULT_CORRECTION_RULES),
                          fuzzyMode: checked ? ("lev10" as const) : ("exact" as const),
                        };
                        commitList({ ...base, correctionRules: next });
                        void save({ correctionRules: next });
                      }}
                    />
                  </Flex>

                  <Flex justify="space-between" align="center">
                    <div>
                      <Typography.Text strong>Tolérance 40%</Typography.Text>
                      <div>
                        <Typography.Text type="secondary">Plus permissif. (Grosses fautes d'orthographe)</Typography.Text>
                      </div>
                    </div>
                    <Switch
                      checked={((list.correctionRules ?? DEFAULT_CORRECTION_RULES).fuzzyMode ?? "exact") === "lev40"}
                      onChange={(checked) => {
                        const base = listRef.current;
                        if (!base) return;
                        const next = {
                          ...(base.correctionRules ?? DEFAULT_CORRECTION_RULES),
                          fuzzyMode: checked ? ("lev40" as const) : ("exact" as const),
                        };
                        commitList({ ...base, correctionRules: next });
                        void save({ correctionRules: next });
                      }}
                    />
                  </Flex>

                  <Flex justify="space-between" align="center">
                    <div>
                      <Typography.Text strong>Mode dyslexie</Typography.Text>
                      <div>
                        <Typography.Text type="secondary">Tolérance basée sur similarité (mots proches)</Typography.Text>
                      </div>
                    </div>
                    <Switch
                      checked={((list.correctionRules ?? DEFAULT_CORRECTION_RULES).fuzzyMode ?? "exact") === "jaroWinkler"}
                      onChange={(checked) => {
                        const base = listRef.current;
                        if (!base) return;
                        const next = {
                          ...(base.correctionRules ?? DEFAULT_CORRECTION_RULES),
                          fuzzyMode: checked ? ("jaroWinkler" as const) : ("exact" as const),
                        };
                        commitList({ ...base, correctionRules: next });
                        void save({ correctionRules: next });
                      }}
                    />
                  </Flex>
                </Space>
              </div>
            </Card>
          ) : null}

          <Flex justify="space-between" align="center" wrap gap={8}>
            <Button
              icon={<LeftOutlined />}
              disabled={activeStep === 0}
              onClick={() => setActiveStep((s) => (Math.max(0, s - 1) as 0 | 1 | 2 | 3))}
            >
              Précédent
            </Button>
            <Button
              type="primary"
              icon={activeStep === 3 ? <SaveOutlined /> : <RightOutlined />}
              iconPosition="end"
              disabled={activeStep !== 3 && activeStep + 1 > maxStepAllowed}
              onClick={() => {
                void (async () => {
                  if (activeStep === 3) {
                    const outcome = await onSaveAll({ silentNoop: true });
                    if (outcome === "validation_failed" || outcome === "failed") return;
                    navigate(ADMIN_HOME_PATH);
                    return;
                  }
                  const next = (activeStep + 1) as 0 | 1 | 2 | 3;
                  if (activeStep === 0) {
                    const ok = await assertStep0Valid();
                    if (!ok) return;
                  }
                  if (next > maxStepAllowed) {
                    message.warning("Complète l’étape précédente avant de passer à la suite.");
                    return;
                  }
                  setActiveStep(next);
                })();
              }}
            >
              {activeStep === 3 ? "Terminer" : "Suivant"}
            </Button>
          </Flex>
        </Space>
      )}
    </div>
  );
}

