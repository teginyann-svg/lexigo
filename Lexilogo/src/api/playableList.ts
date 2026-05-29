import type { VocabList } from "./types";

function hasPlayableWord(l: VocabList): boolean {
  return (
    Boolean(l.published) &&
    (l.entries ?? []).some(
      (e) =>
        e.enabled !== false &&
        Boolean(String(e.source ?? "").trim() || String(e.translation ?? "").trim()),
    )
  );
}

/** Listes publiées prêtes à jouer (Défi, Swipe, etc.). */
export function filterPlayablePublishedLists(lists: VocabList[]): VocabList[] {
  const withWords = lists.filter(hasPlayableWord);
  if (withWords.length > 0) return withWords;
  return lists.filter((l) => Boolean(l.published) && (l.entries?.length ?? 0) > 0);
}

/** Première liste publiée avec au moins une entrée jouable (source ou traduction non vide). */
export function pickFirstPlayableVocabList(lists: VocabList[]): VocabList | undefined {
  return filterPlayablePublishedLists(lists)[0];
}
