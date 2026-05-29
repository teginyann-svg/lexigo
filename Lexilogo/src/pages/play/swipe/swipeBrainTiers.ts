/** Nombre de paliers sur la jauge brain-state (résumé Swipe). */
export const SWIPE_BRAIN_TIER_COUNT = 7;

/**
 * Libellés du haut vers le bas. « Perfect !!! » uniquement à 100 % ;
 * les six paliers suivants couvrent 0–99 %.
 */
export const SWIPE_BRAIN_TIER_LABELS = [
  "Perfect !!!",
  "Excellent !",
  "Très bien !",
  "Bien",
  "Moyen",
  "Oups…",
  "Aïe !",
] as const;

export type SwipeBrainTierLabel = (typeof SWIPE_BRAIN_TIER_LABELS)[number];

/** Index 0 = Perfect (100 % seulement), 1–6 = 0–99 % du haut vers le bas. */
export function swipeBrainTierIndex(precisionPct: number): number {
  const p = Math.max(0, Math.min(100, precisionPct));
  if (p >= 100) return 0;
  const belowPerfectSlots = SWIPE_BRAIN_TIER_COUNT - 1;
  const slot = Math.floor((1 - p / 100) * belowPerfectSlots);
  return Math.min(SWIPE_BRAIN_TIER_COUNT - 1, slot + 1);
}

export function swipeBrainTierLabel(precisionPct: number): SwipeBrainTierLabel {
  return SWIPE_BRAIN_TIER_LABELS[swipeBrainTierIndex(precisionPct)];
}
