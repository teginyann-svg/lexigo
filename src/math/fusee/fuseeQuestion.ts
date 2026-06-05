import {
  FUSEE_ERROR_WEIGHT,
  type FuseeErrorEntry,
  type FuseeQuestion,
} from "./fuseeTypes";

export function factKey(a: number, b: number): string {
  return `${a}x${b}`;
}

function pickTable(tables: readonly number[], rng: () => number): number {
  const i = Math.floor(rng() * tables.length);
  return tables[i] ?? tables[0] ?? 1;
}

export function genererQuestion(
  tables: readonly number[],
  rng: () => number = Math.random,
): FuseeQuestion {
  const a = pickTable(tables, rng);
  const b = Math.floor(rng() * 12) + 1;
  return { a, b, answer: a * b };
}

export function genererChoix(
  correctAnswer: number,
  rng: () => number = Math.random,
): number[] {
  const choices = [correctAnswer];
  let guard = 0;
  while (choices.length < 4 && guard < 100) {
    guard += 1;
    const delta = Math.floor(rng() * 20) - 10;
    const wrong = correctAnswer + delta;
    if (wrong > 0 && !choices.includes(wrong)) {
      choices.push(wrong);
    }
  }
  while (choices.length < 4) {
    const fallback = correctAnswer + choices.length;
    if (fallback > 0 && !choices.includes(fallback)) choices.push(fallback);
    else choices.push(correctAnswer + choices.length + 5);
  }
  return shuffle(choices, rng);
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isTableInMission(tables: readonly number[], table: number): boolean {
  return tables.includes(table);
}

export function pickQuestion(
  tables: readonly number[],
  errors: FuseeErrorEntry[],
  rng: () => number = Math.random,
): FuseeQuestion {
  const pool = errors.filter((e) => e.count > 0 && isTableInMission(tables, e.a));
  if (pool.length > 0 && rng() < 0.7) {
    const totalWeight = pool.reduce((sum, e) => sum + e.count * FUSEE_ERROR_WEIGHT, 0);
    let roll = rng() * totalWeight;
    for (const entry of pool) {
      roll -= entry.count * FUSEE_ERROR_WEIGHT;
      if (roll <= 0) {
        return { a: entry.a, b: entry.b, answer: entry.a * entry.b };
      }
    }
    const last = pool[pool.length - 1];
    return { a: last.a, b: last.b, answer: last.a * last.b };
  }
  return genererQuestion(tables, rng);
}

export function bumpError(errors: FuseeErrorEntry[], a: number, b: number): FuseeErrorEntry[] {
  const next = errors.map((e) => ({ ...e }));
  const existing = next.find((e) => e.a === a && e.b === b);
  if (existing) {
    existing.count += 1;
    return next;
  }
  return [...next, { a, b, count: 1 }];
}
