/**
 * File linéaire des mots à présenter au joueur dans un "pass" (passage) Swipe.
 * Les mots sont consommés strictement de gauche à droite ; un mot raté n'est PAS recyclé
 * en fin de file (le retry est géré au niveau du hook : on rejoue ensuite uniquement la
 * liste des mots ratés dans un nouveau pass).
 */
export type SwipeBatchQueueState = {
  activeIds: string[];
};

export function initBatchQueue(entryIds: string[]): SwipeBatchQueueState {
  return { activeIds: [...entryIds] };
}

export function isBatchQueueEmpty(state: SwipeBatchQueueState): boolean {
  return state.activeIds.length === 0;
}

export function currentBatchEntryId(state: SwipeBatchQueueState): string | undefined {
  return state.activeIds[0];
}

/** Avance d'un cran (connu ou pas — le suivi des ratés se fait côté hook). */
function advance(state: SwipeBatchQueueState): SwipeBatchQueueState {
  if (state.activeIds.length === 0) return state;
  return { activeIds: state.activeIds.slice(1) };
}

export function markBatchKnown(state: SwipeBatchQueueState): SwipeBatchQueueState {
  return advance(state);
}

export function markBatchUnknown(state: SwipeBatchQueueState): SwipeBatchQueueState {
  return advance(state);
}
