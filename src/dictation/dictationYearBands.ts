import type { ClassicTextDifficulty } from "../frenchClassic/difficulty";

type ParagraphLike = { id: string; text: string };

/**
 * Per-class dictation length (cantonal / Harmos).
 * App classes: 6ème–11ème (5H shares the short band with 6H → 6ème).
 */
export type DictationClasseProfile = {
  classeKey: string;
  /** App label, e.g. 7ème */
  label: string;
  /** Harmos shorthand, e.g. 7H */
  harmosLabel: string;
  agesLabel: string;
  difficulty: ClassicTextDifficulty;
  minWords: number;
  maxWords: number;
  focus: string;
};

/** One profile per app class — length adapts within the pedagogical band. */
export const DICTATION_CLASSE_PROFILES: readonly DictationClasseProfile[] = [
  {
    classeKey: "6",
    label: "6ème",
    harmosLabel: "6H",
    agesLabel: "8–10 ans",
    difficulty: "facile",
    minWords: 40,
    maxWords: 60,
    focus: "Accords de base (genre, nombre, sujets simples).",
  },
  {
    classeKey: "7",
    label: "7ème",
    harmosLabel: "7H",
    agesLabel: "10–11 ans",
    difficulty: "moyen",
    minWords: 70,
    maxWords: 85,
    focus: "Longueur type Épreuves Cantonales de Référence (ECR).",
  },
  {
    classeKey: "8",
    label: "8ème",
    harmosLabel: "8H",
    agesLabel: "11–12 ans",
    difficulty: "moyen",
    minWords: 85,
    maxWords: 100,
    focus: "Longueur type Épreuves Cantonales de Référence (ECR).",
  },
  {
    classeKey: "9",
    label: "9ème",
    harmosLabel: "9H",
    agesLabel: "12–13 ans",
    difficulty: "difficile",
    minWords: 100,
    maxWords: 120,
    focus: "Textes littéraires ou complexes.",
  },
  {
    classeKey: "10",
    label: "10ème",
    harmosLabel: "10H",
    agesLabel: "13–14 ans",
    difficulty: "difficile",
    minWords: 120,
    maxWords: 135,
    focus: "Textes littéraires ou complexes.",
  },
  {
    classeKey: "11",
    label: "11ème",
    harmosLabel: "11H",
    agesLabel: "14–15 ans",
    difficulty: "difficile",
    minWords: 135,
    maxWords: 150,
    focus: "Textes littéraires ou complexes.",
  },
] as const;

/** @deprecated Prefer DICTATION_CLASSE_PROFILES — kept for band grouping docs. */
export type DictationYearBandId = "6" | "7-8" | "9-11";

export type DictationYearBand = {
  id: DictationYearBandId;
  difficulty: ClassicTextDifficulty;
  classeKeys: readonly string[];
  harmosLabel: string;
  agesLabel: string;
  minWords: number;
  maxWords: number;
  focus: string;
  catalogBlurb: string;
};

export const DICTATION_YEAR_BANDS: readonly DictationYearBand[] = [
  {
    id: "6",
    difficulty: "facile",
    classeKeys: ["6"],
    harmosLabel: "5H–6H",
    agesLabel: "8–10 ans",
    minWords: 40,
    maxWords: 60,
    focus: "Accords de base (genre, nombre, sujets simples).",
    catalogBlurb: "Textes simples · 40–60 mots · accords de base",
  },
  {
    id: "7-8",
    difficulty: "moyen",
    classeKeys: ["7", "8"],
    harmosLabel: "7H–8H",
    agesLabel: "10–12 ans",
    minWords: 70,
    maxWords: 100,
    focus: "Longueur type Épreuves Cantonales de Référence (ECR).",
    catalogBlurb: "70–100 mots · niveau ECR (7H–8H)",
  },
  {
    id: "9-11",
    difficulty: "difficile",
    classeKeys: ["9", "10", "11"],
    harmosLabel: "9H–11H",
    agesLabel: "12–15 ans",
    minWords: 100,
    maxWords: 150,
    focus: "Textes littéraires ou complexes.",
    catalogBlurb: "100–150 mots · textes littéraires ou complexes",
  },
] as const;

export function countDictationWords(text: string): number {
  return text
    .replace(/\*/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function normalizeClasseKey(classeKey: string | undefined): string {
  return String(classeKey ?? "")
    .trim()
    .replace(/ème$/i, "");
}

export function dictationProfileForClasse(
  classeKey: string | undefined,
): DictationClasseProfile {
  const key = normalizeClasseKey(classeKey);
  return (
    DICTATION_CLASSE_PROFILES.find((p) => p.classeKey === key) ?? DICTATION_CLASSE_PROFILES[0]!
  );
}

export function dictationBandForClasse(classeKey: string | undefined): DictationYearBand {
  const key = normalizeClasseKey(classeKey);
  return (
    DICTATION_YEAR_BANDS.find((b) => b.classeKeys.includes(key)) ?? DICTATION_YEAR_BANDS[0]!
  );
}

export function dictationBandForDifficulty(
  difficulty: ClassicTextDifficulty,
): DictationYearBand {
  return (
    DICTATION_YEAR_BANDS.find((b) => b.difficulty === difficulty) ?? DICTATION_YEAR_BANDS[0]!
  );
}

export function wordsInRangeLabel(minWords: number, maxWords: number): string {
  return `${minWords}–${maxWords} mots`;
}

/** Split prose into sentences (keeps trailing . ! ? …). Includes a final fragment if any. */
export function splitDictationSentences(text: string): string[] {
  const normalized = String(text ?? "")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) return [];
  const parts = normalized.match(/[^.!?…]+[.!?…]+\s*|[^.!?…]+$/g);
  if (!parts) return [normalized];
  return parts.map((p) => p.trim()).filter(Boolean);
}

/** Only complete sentences (must end with . ! ? …). Drops trailing fragments. */
export function splitCompleteDictationSentences(text: string): string[] {
  return splitDictationSentences(text).filter((s) => /[.!?…]["»']?\s*$/.test(s));
}

/**
 * Fit excerpt to a classe profile: add whole sentences until `maxWords`.
 * Always cuts on a sentence end — may finish shorter than maxWords.
 */
export function sliceDictationForClasse<T extends ParagraphLike>(
  paragraphs: T[],
  classeKey: string | undefined,
): T[] {
  const { maxWords } = dictationProfileForClasse(classeKey);
  return sliceDictationToMaxWords(paragraphs, maxWords);
}

/**
 * Keep whole sentences while total words ≤ `maxWords`.
 * Always ends on `.` `!` `?` `…` — may be shorter than `maxWords`.
 * Never keeps a mid-sentence fragment from the corpus.
 */
export function sliceDictationToMaxWords<T extends ParagraphLike>(
  paragraphs: T[],
  maxWords: number,
): T[] {
  if (maxWords <= 0 || paragraphs.length === 0) return [];
  const out: T[] = [];
  let total = 0;
  let stop = false;

  for (const p of paragraphs) {
    if (stop) break;
    const sentences = splitCompleteDictationSentences(p.text);
    if (sentences.length === 0) continue;
    const kept: string[] = [];

    for (const sentence of sentences) {
      const n = countDictationWords(sentence);
      if (total === 0) {
        // First complete sentence — keep even if slightly over max (never cut mid-sentence).
        kept.push(sentence);
        total += n;
        if (total >= maxWords) {
          stop = true;
          break;
        }
        continue;
      }
      if (total + n > maxWords) {
        stop = true;
        break;
      }
      kept.push(sentence);
      total += n;
    }

    if (kept.length > 0) {
      out.push({ ...p, text: kept.join(" ") });
    }
  }

  if (out.length > 0) return out;

  // Fallback: take text up to the last sentence end in the first paragraphs.
  const joined = paragraphs.map((p) => p.text).join(" ");
  const complete = splitCompleteDictationSentences(joined);
  if (complete.length > 0) {
    const first = paragraphs[0]!;
    return [{ ...first, text: complete[0]! }];
  }
  return paragraphs.slice(0, 1);
}

export function dictationWordCountForClasse(
  fullWordCount: number,
  classeKey: string | undefined,
): number {
  const profile = dictationProfileForClasse(classeKey);
  return Math.min(fullWordCount, profile.maxWords);
}
