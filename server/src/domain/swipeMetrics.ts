import type { SwipeListProgressPayload } from "./progress";

export function pctOrZero(num: number, denom: number): number {
  if (denom <= 0) return 0;
  return Math.round((num / denom) * 100);
}

/** % maîtrise Swipe : rétention 1ʳᵉ tentative, sinon avancement sur la liste. */
export function swipeListMasteryPct(
  swipe: SwipeListProgressPayload | null | undefined,
  entryCount: number,
): number | null {
  if (!swipe) return null;

  const known = swipe.firstAttemptKnown ?? 0;
  const missed = swipe.firstAttemptMissed ?? 0;
  const seen = known + missed;
  if (seen > 0) return pctOrZero(known, seen);

  if (entryCount > 0 && swipe.wordsCompleted > 0) {
    return pctOrZero(Math.min(swipe.wordsCompleted, entryCount), entryCount);
  }

  return swipe.wordsCompleted > 0 ? 0 : null;
}
