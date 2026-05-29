import { listLists } from "../../api/lists";
import type { PlayVocabList, VocabEntry, VocabList } from "../../api/types";
import {
  GERMAN_VOCAB_CHAPTERS,
  RECAP_SOURCE_CHAPTER_INDICES,
  RECAP_TEST_CHAPTER_INDEX,
  RECAP_TEST_LIST_ID,
} from "./vocabCatalogChapters";
import { resolveChapterList } from "./resolveChapterList";

export { RECAP_TEST_LIST_ID, RECAP_TEST_CHAPTER_INDEX };

export const RECAP_WORDS_PER_CHAPTER = 5;

function shuffleInPlace<T>(items: T[]): void {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
}

function playableEntries(list: VocabList): VocabEntry[] {
  return (list.entries ?? []).filter(
    (e) =>
      e.enabled !== false &&
      Boolean(String(e.source ?? "").trim() || String(e.translation ?? "").trim()),
  );
}

export type RecapSourceChapter = { chapterIndex: number; list: VocabList };

/** Les 8 listes chapitres requises pour composer le test récapitulatif. */
export function resolveRecapSourceChapters(lists: readonly VocabList[]): RecapSourceChapter[] {
  const resolved: RecapSourceChapter[] = [];
  for (const index of RECAP_SOURCE_CHAPTER_INDICES) {
    const chapter = GERMAN_VOCAB_CHAPTERS.find((c) => c.index === index);
    if (!chapter) continue;
    const list = resolveChapterList(chapter, lists);
    if (list) resolved.push({ chapterIndex: index, list });
  }
  return resolved;
}

export function isRecapTestReady(lists: readonly VocabList[]): boolean {
  return resolveRecapSourceChapters(lists).length === RECAP_SOURCE_CHAPTER_INDICES.length;
}

/**
 * Échantillon : 5 mots aléatoires par chapitre (1–8), nouvelle composition à chaque appel.
 */
export function buildRecapTestPlayList(sources: readonly RecapSourceChapter[]): PlayVocabList {
  const entries: VocabEntry[] = [];
  let correctionRules = sources[0]?.list.correctionRules;

  for (const { chapterIndex, list } of sources) {
    if (!correctionRules && list.correctionRules) correctionRules = list.correctionRules;

    const pool = playableEntries(list);
    const picked = [...pool];
    shuffleInPlace(picked);
    const sample = picked.slice(0, Math.min(RECAP_WORDS_PER_CHAPTER, picked.length));

    for (const entry of sample) {
      entries.push({
        ...entry,
        id: `recap-c${chapterIndex}-${entry.id}`,
      });
    }
  }

  shuffleInPlace(entries);

  return {
    id: RECAP_TEST_LIST_ID,
    title: "TEST récapitulatif",
    subject: "Allemand",
    correctionRules: correctionRules ?? {
      trim: true,
      caseSensitive: false,
      ignoreAccents: true,
      ignorePunctuation: true,
      fuzzyMode: "lev10",
    },
    entries,
  };
}

export async function loadRecapTestPlayList(): Promise<PlayVocabList> {
  const allLists = await listLists();
  const sources = resolveRecapSourceChapters(allLists);
  if (sources.length !== RECAP_SOURCE_CHAPTER_INDICES.length) {
    throw new Error(
      "Le test récapitulatif nécessite les 8 listes de chapitres publiées (9.1 à 9.8).",
    );
  }
  return buildRecapTestPlayList(sources);
}

export function isRecapTestListId(listId: string): boolean {
  return listId === RECAP_TEST_LIST_ID;
}

/** Nouvel échantillon avant une nouvelle partie (réutilise `reload` du hook play). */
export function resampleRecapBeforeReplay(listId: string, reload: () => void): void {
  if (isRecapTestListId(listId)) reload();
}
