import { appAssetUrl } from "../appBaseUrl";
import type { CorrectionRules, PlayVocabList, VocabList } from "./types";

/** En prod, ancrer sur ce chunk (`…/assets/…js`) pour que le fetch ne dépende pas de l’URL de la page WP. */
function hardcodedSnapshotFetchUrl(): string {
  if (import.meta.env.DEV) return appAssetUrl("lexilogo-hardcoded-lists.json");
  /* Résolu au runtime par rapport au chunk `assets/*.js` (pas l’URL de la page WP). */
  return new URL(/* @vite-ignore */ "../lexilogo-hardcoded-lists.json", import.meta.url).href;
}

const DEFAULT_CORRECTION_RULES: CorrectionRules = {
  trim: false,
  caseSensitive: false,
  ignoreAccents: false,
  ignorePunctuation: false,
  fuzzyMode: "exact",
};

type SnapshotFile = { lists?: VocabList[] };

let cachedLists: VocabList[] | null = null;

/**
 * Loads `{ lists: VocabList[] }` from the static snapshot. Cached for the session.
 * Used when the Fastify `/api/lists` API is unreachable (e.g. static hosting).
 */
export async function loadHardcodedListsFromSnapshot(): Promise<VocabList[]> {
  if (cachedLists) return cachedLists;

  const res = await fetch(hardcodedSnapshotFetchUrl(), { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Fichier snapshot indisponible (${res.status} ${res.statusText})`);
  }
  const ct = res.headers.get("content-type") ?? "";
  if (!ct.includes("application/json")) {
    throw new Error("Le snapshot des listes n’est pas du JSON");
  }
  const data = (await res.json()) as SnapshotFile;
  if (!Array.isArray(data.lists)) {
    throw new Error("Format snapshot invalide (attendu: { lists: [...] })");
  }
  cachedLists = data.lists;
  return cachedLists;
}

/** For tests or hot reload if snapshot file changes without full page reload. */
export function clearHardcodedListsSnapshotCache(): void {
  cachedLists = null;
}

/**
 * Same shape as `GET /api/play/lists/:id` (published list + enabled entries only).
 * Used when the API is down and the game still needs list data from the snapshot.
 */
export async function loadPlayVocabListFromSnapshot(listId: string): Promise<PlayVocabList> {
  const lists = await loadHardcodedListsFromSnapshot();
  const list = lists.find((l) => l.id === listId);
  if (!list) {
    throw new Error("404 NOT_FOUND");
  }
  if (!list.published) {
    throw new Error("403 NOT_PUBLISHED");
  }
  const entries = (list.entries ?? []).filter((e) => e?.enabled !== false);
  return {
    id: list.id,
    title: list.title,
    subject: list.subject,
    tracks: list.tracks ?? "",
    correctionRules: { ...DEFAULT_CORRECTION_RULES, ...(list.correctionRules ?? {}) },
    entries,
  };
}
