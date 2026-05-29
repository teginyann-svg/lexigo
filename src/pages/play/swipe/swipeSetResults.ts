export type SwipeSetResult = {
  setNumber: number;
  wordIds: readonly string[];
  knownCount: number;
  missedCount: number;
  missedIds: readonly string[];
};

export function buildSetResult(
  setNumber: number,
  wordIds: readonly string[],
  firstAttempt: Record<string, boolean>,
): SwipeSetResult {
  const missedIds = wordIds.filter((id) => firstAttempt[id] === false);
  return {
    setNumber,
    wordIds,
    knownCount: wordIds.length - missedIds.length,
    missedCount: missedIds.length,
    missedIds,
  };
}

export function mergeSetResultsAfterPass(
  sets: readonly SwipeSetResult[],
  passResults: Record<string, boolean>,
): SwipeSetResult[] {
  const retriedIds = new Set(Object.keys(passResults));
  return sets.map((s) => {
    const touched = s.missedIds.some((id) => retriedIds.has(id));
    if (!touched) return s;
    const missedIds = s.missedIds.filter((id) => passResults[id] === false);
    return {
      ...s,
      missedIds,
      missedCount: missedIds.length,
      knownCount: s.wordIds.length - missedIds.length,
    };
  });
}

export function allMissedIdsFromSets(sets: readonly SwipeSetResult[]): string[] {
  return [...new Set(sets.flatMap((s) => s.missedIds))];
}

export type SwipeSetResultsAggregate = {
  knownCount: number;
  missedCount: number;
  wordCount: number;
};

/** Totaux 1ʳᵉ tentative agrégés sur plusieurs sets. */
export function aggregateSwipeSetResults(sets: readonly SwipeSetResult[]): SwipeSetResultsAggregate {
  return sets.reduce(
    (acc, set) => ({
      knownCount: acc.knownCount + set.knownCount,
      missedCount: acc.missedCount + set.missedCount,
      wordCount: acc.wordCount + set.wordIds.length,
    }),
    { knownCount: 0, missedCount: 0, wordCount: 0 },
  );
}
