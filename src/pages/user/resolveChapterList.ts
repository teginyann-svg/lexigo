import type { VocabList } from "../../api/types";
import type { VocabCatalogChapter } from "./vocabCatalogChapters";

function normalizeTitle(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ");
}

/** Retire le préfixe « 9.N. » des titres de liste admin. */
function stripChapterPrefix(title: string): string {
  return title.replace(/^\d+\.\d+\.\s*/, "").trim();
}

export function resolveChapterList(
  chapter: VocabCatalogChapter,
  lists: readonly VocabList[],
): VocabList | undefined {
  const chapterNorm = normalizeTitle(chapter.title);
  const expectedFull = normalizeTitle(`9.${chapter.index}. ${chapter.title}`);

  const exact = lists.find((list) => normalizeTitle(list.title) === expectedFull);
  if (exact) return exact;

  return lists.find((list) => normalizeTitle(stripChapterPrefix(list.title)) === chapterNorm);
}

export function buildChapterListIdMap(
  chapters: readonly VocabCatalogChapter[],
  lists: readonly VocabList[],
): Map<number, string> {
  const map = new Map<number, string>();
  for (const chapter of chapters) {
    const list = resolveChapterList(chapter, lists);
    if (list) map.set(chapter.index, list.id);
  }
  return map;
}
