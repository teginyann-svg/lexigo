import {
  FABRIQUE_MAX_TABLE,
  FABRIQUE_MIN_TABLE,
  FABRIQUE_PRODUCTS_COUNT,
} from "./fabriqueTypes";

export function isValidFabriqueTable(table: number): boolean {
  return (
    Number.isInteger(table) &&
    table >= FABRIQUE_MIN_TABLE &&
    table <= FABRIQUE_MAX_TABLE
  );
}

export function tableProducts(table: number): number[] {
  return Array.from({ length: FABRIQUE_PRODUCTS_COUNT }, (_, i) => table * (i + 1));
}

/** Affichage sur 2 lignes (5+5) quand les résultats ont 3 chiffres (ex. tables de 10 à 12). */
export function productsNeedTwoRows(products: number[]): boolean {
  return products.length > 0 && Math.max(...products) >= 100;
}

export function repeatedAdditionHelp(table: number, multiplier: number): string {
  const answer = table * multiplier;
  const parts = Array.from({ length: multiplier }, () => String(table));
  return `${table} × ${multiplier} = ${parts.join(" + ")} = ${answer}`;
}

export function seededShuffle<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  let s = seed;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function shuffleSeed(table: number, tier: number): number {
  return table * 100 + tier * 17;
}

export function genererChoixFabrique(
  correctAnswer: number,
  rng: () => number = Math.random,
): number[] {
  const choices = [correctAnswer];
  let guard = 0;
  while (choices.length < 4 && guard < 100) {
    guard += 1;
    const delta = Math.floor(rng() * 20) - 10;
    const wrong = correctAnswer + delta;
    if (wrong > 0 && !choices.includes(wrong)) choices.push(wrong);
  }
  while (choices.length < 4) {
    const fallback = correctAnswer + choices.length;
    if (fallback > 0 && !choices.includes(fallback)) choices.push(fallback);
    else choices.push(correctAnswer + choices.length + 5);
  }
  for (let i = choices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return choices;
}

const BLANK_COUNT_BY_TIER: Record<1 | 2 | 3, number> = { 1: 2, 2: 4, 3: 6 };

/** Pool niveau 1 : ×3 à ×8 (indices 2–7), jamais ×1 ni ×10. */
const TIER1_BLANK_POOL = [2, 3, 4, 5, 6, 7];

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function fallbackBlankIndicesForTier(tier: 1 | 2 | 3): number[] {
  if (tier === 1) return [2, 4];
  if (tier === 2) return [1, 3, 5, 7];
  return [0, 2, 4, 6, 7, 8];
}

function satisfiesBlankConstraints(indices: number[], tier: 1 | 2 | 3): boolean {
  const blankSet = new Set(indices);
  const visibleCount = FABRIQUE_PRODUCTS_COUNT - blankSet.size;
  if (visibleCount < 3) return false;

  const row1HasVisible = [0, 1, 2, 3, 4].some((i) => !blankSet.has(i));
  const row2HasVisible = [5, 6, 7, 8, 9].some((i) => !blankSet.has(i));
  if (!row1HasVisible || !row2HasVisible) return false;

  if (tier === 1) {
    if (blankSet.has(0) || blankSet.has(9)) return false;
    if (!indices.every((i) => i >= 2 && i <= 7)) return false;
  }

  return true;
}

/** Choisit les emplacements masqués à l'étape « Compléter », différents à chaque partie. */
export function pickRandomBlankIndices(
  tier: 1 | 2 | 3,
  rng: () => number = Math.random,
): number[] {
  const count = BLANK_COUNT_BY_TIER[tier];
  const pool =
    tier === 1
      ? TIER1_BLANK_POOL
      : Array.from({ length: FABRIQUE_PRODUCTS_COUNT }, (_, i) => i);

  if (tier === 1) {
    return shuffleWithRng(pool, rng)
      .slice(0, count)
      .sort((a, b) => a - b);
  }

  for (let attempt = 0; attempt < 200; attempt += 1) {
    const picked = shuffleWithRng(pool, rng)
      .slice(0, count)
      .sort((a, b) => a - b);
    if (satisfiesBlankConstraints(picked, tier)) return picked;
  }

  return fallbackBlankIndicesForTier(tier);
}
