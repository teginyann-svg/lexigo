/** Shared difficulty levels for classic FR school texts (Verbox Phrases, Dictées, …). */

export type ClassicTextDifficulty = "facile" | "moyen" | "difficile";

export const CLASSIC_DIFFICULTY_ORDER: ClassicTextDifficulty[] = [
  "facile",
  "moyen",
  "difficile",
];

export const CLASSIC_DIFFICULTY_LABELS: Record<ClassicTextDifficulty, string> = {
  facile: "Facile",
  moyen: "Moyen",
  difficile: "Difficile",
};

export type ClassicGloss = {
  term: string;
  definition: string;
};

export function foldClassicKey(value: string): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Insert * after glossary terms in prose. */
export function starGlossaryTerms(value: string, terms: string[]): string {
  let out = value;
  const sorted = [...terms].sort((a, b) => b.length - a.length);
  for (const term of sorted) {
    const re = new RegExp(`(?<!\\p{L})(${escapeRegExp(term)})(?!\\*|\\p{L})`, "giu");
    out = out.replace(re, "$1*");
  }
  return out;
}

export function glossaryPresentInText(
  glossary: ClassicGloss[],
  haystackRaw: string,
): ClassicGloss[] {
  const haystack = foldClassicKey(haystackRaw);
  return glossary.filter((g) => haystack.includes(foldClassicKey(g.term)));
}
