/**
 * Progression Swipe — modèle simplifié :
 *  - aucune logique « daily » (pas de date, pas d'objectif XP/mots du jour)
 *  - aucune XP persistée (l'XP existe uniquement le temps d'une session, affichée dans le HUD)
 *  - on stocke uniquement, par liste, combien de mots le joueur a déjà maîtrisés (`wordsCompleted`).
 *    Ce compteur avance par paliers de SWIPE_SET_SIZE (cf. swipeConstants) chaque fois qu'un
 *    set est terminé avec succès (tous les mots du set finalement connus).
 */

import { LOCAL_STORAGE_KEYS } from "../../../auth/localPlayData";

/** Facteur d'affichage / session pour les gains et pertes Swipe (+1 → +100, etc.). */
export const SWIPE_XP_MULTIPLIER = 100;

const STORAGE_KEY = LOCAL_STORAGE_KEYS.swipeProgress;
const LEGACY_STORAGE_KEY = LOCAL_STORAGE_KEYS.swipeProgressLegacy;

export type SwipeListProgress = {
  /** Nombre de mots déjà validés dans la liste (avance par sets de SWIPE_SET_SIZE). */
  wordsCompleted: number;
  /** Mots connus dès la 1ʳᵉ tentative (cumul, tous sets terminés). */
  firstAttemptKnown?: number;
  /** Mots ratés à la 1ʳᵉ tentative avant retry du set (cumul). */
  firstAttemptMissed?: number;
};

export type SwipeProgress = {
  lists: Record<string, SwipeListProgress>;
};

function defaultProgress(): SwipeProgress {
  return { lists: {} };
}

function nonNegativeInt(value: unknown): number {
  return typeof value === "number" && value >= 0 ? value : 0;
}

function sanitizeListProgress(raw: unknown): SwipeListProgress {
  if (!raw || typeof raw !== "object") return { wordsCompleted: 0, firstAttemptKnown: 0, firstAttemptMissed: 0 };
  const o = raw as Partial<SwipeListProgress>;
  return {
    wordsCompleted: nonNegativeInt(o.wordsCompleted),
    firstAttemptKnown: nonNegativeInt(o.firstAttemptKnown),
    firstAttemptMissed: nonNegativeInt(o.firstAttemptMissed),
  };
}

function listEntry(progress: SwipeProgress, listId: string): SwipeListProgress {
  return sanitizeListProgress(progress.lists[listId]);
}

function sanitizeProgress(raw: unknown): SwipeProgress {
  if (!raw || typeof raw !== "object") return defaultProgress();
  const o = raw as Partial<SwipeProgress>;
  const listsRaw =
    o.lists && typeof o.lists === "object" ? (o.lists as Record<string, unknown>) : {};
  const lists: Record<string, SwipeListProgress> = {};
  for (const [listId, lp] of Object.entries(listsRaw)) {
    lists[listId] = sanitizeListProgress(lp);
  }
  return { lists };
}

function readStoredProgress(): SwipeProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    return raw ? sanitizeProgress(JSON.parse(raw)) : defaultProgress();
  } catch {
    return defaultProgress();
  }
}

export function loadSwipeProgress(): SwipeProgress {
  try {
    return readStoredProgress();
  } catch {
    return defaultProgress();
  }
}

export function getListWordsCompleted(progress: SwipeProgress, listId: string): number {
  return listEntry(progress, listId).wordsCompleted;
}

export function getListFirstAttemptKnown(progress: SwipeProgress, listId: string): number {
  return listEntry(progress, listId).firstAttemptKnown ?? 0;
}

export function getListFirstAttemptMissed(progress: SwipeProgress, listId: string): number {
  return listEntry(progress, listId).firstAttemptMissed ?? 0;
}

export function parseSwipeListProgress(raw: unknown): SwipeListProgress {
  return sanitizeListProgress(raw);
}

function hasListProgressData(entry: SwipeListProgress): boolean {
  return (
    entry.wordsCompleted > 0 ||
    (entry.firstAttemptKnown ?? 0) > 0 ||
    (entry.firstAttemptMissed ?? 0) > 0
  );
}

/** Progression locale d'une liste (avant migration serveur). */
export function loadLocalListProgress(listId: string): SwipeListProgress | null {
  const entry = listEntry(loadSwipeProgress(), listId);
  return hasListProgressData(entry) ? entry : null;
}

/** Retire une liste du cache local après migration serveur. */
export function removeLocalListProgress(listId: string): void {
  const progress = loadSwipeProgress();
  if (!(listId in progress.lists)) return;
  const lists = { ...progress.lists };
  delete lists[listId];
  saveSwipeProgressLocal({ lists });
}

type RemoteListSaveFn = (listId: string, listProgress: SwipeListProgress) => void;
let remoteListSave: RemoteListSaveFn | null = null;

/** Active la persistance serveur (session enfant) — debounce côté appelant. */
export function setSwipeRemoteListSave(fn: RemoteListSaveFn | null): void {
  remoteListSave = fn;
}

function saveSwipeProgressLocal(progress: SwipeProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // localStorage indisponible
  }
}

function commitProgress(progress: SwipeProgress, changedListId: string): void {
  if (remoteListSave) {
    remoteListSave(changedListId, listEntry(progress, changedListId));
    return;
  }
  saveSwipeProgressLocal(progress);
}

export function saveSwipeProgress(progress: SwipeProgress): void {
  saveSwipeProgressLocal(progress);
}

/** Avance la progression d'une liste de `wordsAdded` mots et persiste. */
export function advanceListProgress(
  progress: SwipeProgress,
  listId: string,
  wordsAdded: number,
): SwipeProgress {
  if (wordsAdded <= 0) return progress;
  const prev = listEntry(progress, listId);
  const next: SwipeProgress = {
    ...progress,
    lists: {
      ...progress.lists,
      [listId]: { ...prev, wordsCompleted: prev.wordsCompleted + wordsAdded },
    },
  };
  commitProgress(next, listId);
  return next;
}

/** Enregistre les stats 1ʳᵉ tentative d'un set terminé (persisté par liste). */
export function appendSetFirstAttemptStats(
  progress: SwipeProgress,
  listId: string,
  knownAdded: number,
  missedAdded: number,
): SwipeProgress {
  if (knownAdded <= 0 && missedAdded <= 0) return progress;
  const prev = listEntry(progress, listId);
  const next: SwipeProgress = {
    ...progress,
    lists: {
      ...progress.lists,
      [listId]: {
        ...prev,
        firstAttemptKnown: (prev.firstAttemptKnown ?? 0) + knownAdded,
        firstAttemptMissed: (prev.firstAttemptMissed ?? 0) + missedAdded,
      },
    },
  };
  commitProgress(next, listId);
  return next;
}

/** Annule les stats 1ʳᵉ tentative d'un set (ex. « Recommencer ce set »). */
export function retreatSetFirstAttemptStats(
  progress: SwipeProgress,
  listId: string,
  knownToRetreat: number,
  missedToRetreat: number,
): SwipeProgress {
  if (knownToRetreat <= 0 && missedToRetreat <= 0) return progress;
  const prev = listEntry(progress, listId);
  const next: SwipeProgress = {
    ...progress,
    lists: {
      ...progress.lists,
      [listId]: {
        ...prev,
        firstAttemptKnown: Math.max(0, (prev.firstAttemptKnown ?? 0) - knownToRetreat),
        firstAttemptMissed: Math.max(0, (prev.firstAttemptMissed ?? 0) - missedToRetreat),
      },
    },
  };
  commitProgress(next, listId);
  return next;
}

/** Annule une avance de progression (ex. rejouer le set qu'on vient de terminer). */
export function retreatListProgress(
  progress: SwipeProgress,
  listId: string,
  wordsToRetreat: number,
): SwipeProgress {
  if (wordsToRetreat <= 0) return progress;
  const prev = listEntry(progress, listId);
  const next: SwipeProgress = {
    ...progress,
    lists: {
      ...progress.lists,
      [listId]: { ...prev, wordsCompleted: Math.max(0, prev.wordsCompleted - wordsToRetreat) },
    },
  };
  commitProgress(next, listId);
  return next;
}

/**
 * Persiste un set interrompu (sortie volontaire en cours de partie).
 * Avance `wordsCompleted` du nombre de mots déjà vus (1ʳᵉ tentative enregistrée)
 * et cumule les stats de 1ʳᵉ tentative correspondantes.
 */
export function persistPartialSetProgress(
  progress: SwipeProgress,
  listId: string,
  setWordIds: readonly string[],
  firstAttempt: Readonly<Record<string, boolean>>,
): SwipeProgress {
  const seenIds = setWordIds.filter((id) => id in firstAttempt);
  if (seenIds.length === 0) return progress;
  const known = seenIds.filter((id) => firstAttempt[id]).length;
  const missed = seenIds.length - known;
  let next = advanceListProgress(progress, listId, seenIds.length);
  next = appendSetFirstAttemptStats(next, listId, known, missed);
  return next;
}

/** Réinitialise la progression d'une liste à 0. Utilisé par « Retest » (mode test). */
export function resetListProgress(progress: SwipeProgress, listId: string): SwipeProgress {
  const next: SwipeProgress = {
    ...progress,
    lists: {
      ...progress.lists,
      [listId]: { wordsCompleted: 0, firstAttemptKnown: 0, firstAttemptMissed: 0 },
    },
  };
  commitProgress(next, listId);
  return next;
}

/** XP perdue à chaque swipe gauche (−100). */
export function xpLossForUnknown(): number {
  return SWIPE_XP_MULTIPLIER;
}

/** XP gagnée à chaque swipe droite (+100). */
export function xpGainForKnown(): number {
  return SWIPE_XP_MULTIPLIER;
}
