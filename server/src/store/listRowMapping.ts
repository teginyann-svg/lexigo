import { vocabListSchema, type VocabList } from "../domain/vocab";
import { listTracksColumnEnabled } from "./lexigoListsDbCapabilities";

export type LexigoListRow = {
  id: string;
  title: string;
  description: string;
  subject: string;
  classe: string;
  annee: string;
  niveau: string;
  tracks: string;
  published: boolean;
  is_platform_catalog: boolean;
  owner_teacher_id: string | null;
  correction_rules: VocabList["correctionRules"];
  entries: VocabList["entries"];
  created_at: string;
  updated_at: string;
};

export function rowToVocabList(row: LexigoListRow): VocabList {
  return vocabListSchema.parse({
    id: row.id,
    title: row.title ?? "",
    description: row.description ?? "",
    subject: row.subject ?? "",
    classe: row.classe ?? "",
    annee: row.annee ?? "",
    niveau: row.niveau ?? "",
    tracks: listTracksColumnEnabled() ? (row.tracks ?? "") : "",
    published: row.published ?? false,
    correctionRules: row.correction_rules ?? {},
    entries: row.entries ?? [],
    createdAt: Date.parse(row.created_at) || Date.now(),
    updatedAt: Date.parse(row.updated_at) || Date.now(),
  });
}

export function vocabListToRow(list: VocabList, partial = false): Partial<LexigoListRow> {
  const row: Partial<LexigoListRow> = {
    id: list.id,
    title: list.title,
    description: list.description,
    subject: list.subject,
    classe: list.classe ?? "",
    annee: list.annee ?? "",
    niveau: list.niveau ?? "",
    ...(listTracksColumnEnabled() ? { tracks: list.tracks ?? "" } : {}),
    published: list.published,
    correction_rules: list.correctionRules,
    entries: list.entries,
    updated_at: new Date(list.updatedAt).toISOString(),
  };
  if (!partial) {
    row.is_platform_catalog = true;
    row.owner_teacher_id = null;
    row.created_at = new Date(list.createdAt).toISOString();
  }
  return row;
}
