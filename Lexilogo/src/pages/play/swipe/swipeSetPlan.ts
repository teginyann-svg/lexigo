import type { VocabEntry } from "../../../api/types";
import { SWIPE_SET_SIZE } from "./swipeConstants";

/** Liste des entrées jouables (activées + au moins un côté source/translation non vide), dans l'ordre. */
export function playableEntriesInOrder(entries: readonly VocabEntry[]): VocabEntry[] {
  return entries.filter(
    (e) =>
      e.enabled !== false &&
      Boolean(String(e.source ?? "").trim() || String(e.translation ?? "").trim()),
  );
}

export function playableEntryIdsInOrder(entries: readonly VocabEntry[]): string[] {
  return playableEntriesInOrder(entries).map((e) => e.id);
}

/**
 * IDs du prochain "set" à jouer : jusqu'à SWIPE_SET_SIZE mots à partir de `wordsCompleted`
 * dans la liste. Le dernier set peut être plus court si la liste ne termine pas pile.
 */
export function nextSetWordIds(
  entries: readonly VocabEntry[],
  wordsCompleted: number,
): string[] {
  const ids = playableEntryIdsInOrder(entries);
  const start = Math.min(Math.max(0, wordsCompleted), ids.length);
  return ids.slice(start, start + SWIPE_SET_SIZE);
}

/** Index du set en cours (0-based) déduit du nombre de mots déjà complétés. */
export function setIndexFromOffset(wordsCompleted: number): number {
  return Math.floor(Math.max(0, wordsCompleted) / SWIPE_SET_SIZE);
}

/** Nombre total de sets dans la liste (le dernier peut être incomplet). */
export function totalSets(entries: readonly VocabEntry[]): number {
  const n = playableEntryIdsInOrder(entries).length;
  return n === 0 ? 0 : Math.ceil(n / SWIPE_SET_SIZE);
}
