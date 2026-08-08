/** Modes / temps exposés par conjugation-fr (Verbiste), libellés FR.
 *  Ordre des tableaux = référence type Bescherelle (voir Verbox UI).
 */

export type ConjugationModeId =
  | "indicative"
  | "conditional"
  | "subjunctive"
  | "imperative"
  | "infinitive"
  | "participle";

export type ConjugationAspect = "simple" | "compound";

/** Modes used for person-based practice prompts (skip infinitive / participle). */
export const PRACTICE_MODE_IDS: readonly ConjugationModeId[] = [
  "indicative",
  "conditional",
  "subjunctive",
  "imperative",
] as const;

export type ConjugationSlot = {
  mode: ConjugationModeId;
  tense: string;
  modeLabel: string;
  tenseLabel: string;
  aspect: ConjugationAspect;
  /** Built in the service (not a native conjugation-fr tense). */
  synthetic?: boolean;
};

/**
 * Ordre Bescherelle :
 * Indicatif (présent → imparfait → passé simple → futur | composés)
 * → Conditionnel → Subjonctif → Impératif → Infinitif → Participe
 */
export const CONJUGATION_SLOTS: readonly ConjugationSlot[] = [
  // Indicatif — simples (colonne gauche)
  {
    mode: "indicative",
    tense: "present",
    modeLabel: "Indicatif",
    tenseLabel: "Présent",
    aspect: "simple",
  },
  {
    mode: "indicative",
    tense: "imperfect",
    modeLabel: "Indicatif",
    tenseLabel: "Imparfait",
    aspect: "simple",
  },
  {
    mode: "indicative",
    tense: "simple-past",
    modeLabel: "Indicatif",
    tenseLabel: "Passé simple",
    aspect: "simple",
  },
  {
    mode: "indicative",
    tense: "future",
    modeLabel: "Indicatif",
    tenseLabel: "Futur simple",
    aspect: "simple",
  },
  // Indicatif — composés (colonne droite)
  {
    mode: "indicative",
    tense: "perfect-tense",
    modeLabel: "Indicatif",
    tenseLabel: "Passé composé",
    aspect: "compound",
  },
  {
    mode: "indicative",
    tense: "pluperfect",
    modeLabel: "Indicatif",
    tenseLabel: "Plus-que-parfait",
    aspect: "compound",
  },
  {
    mode: "indicative",
    tense: "anterior-past",
    modeLabel: "Indicatif",
    tenseLabel: "Passé antérieur",
    aspect: "compound",
  },
  {
    mode: "indicative",
    tense: "anterior-future",
    modeLabel: "Indicatif",
    tenseLabel: "Futur antérieur",
    aspect: "compound",
  },
  // Conditionnel
  {
    mode: "conditional",
    tense: "present",
    modeLabel: "Conditionnel",
    tenseLabel: "Présent",
    aspect: "simple",
  },
  {
    mode: "conditional",
    tense: "conditional-past",
    modeLabel: "Conditionnel",
    tenseLabel: "Passé",
    aspect: "compound",
  },
  // Subjonctif
  {
    mode: "subjunctive",
    tense: "present",
    modeLabel: "Subjonctif",
    tenseLabel: "Présent",
    aspect: "simple",
  },
  {
    mode: "subjunctive",
    tense: "imperfect",
    modeLabel: "Subjonctif",
    tenseLabel: "Imparfait",
    aspect: "simple",
  },
  {
    mode: "subjunctive",
    tense: "subjunctive-past",
    modeLabel: "Subjonctif",
    tenseLabel: "Passé",
    aspect: "compound",
  },
  {
    mode: "subjunctive",
    tense: "subjunctive-pluperfect",
    modeLabel: "Subjonctif",
    tenseLabel: "Plus-que-parfait",
    aspect: "compound",
  },
  // Impératif
  {
    mode: "imperative",
    tense: "imperative-present",
    modeLabel: "Impératif",
    tenseLabel: "Présent",
    aspect: "simple",
  },
  {
    mode: "imperative",
    tense: "imperative-past",
    modeLabel: "Impératif",
    tenseLabel: "Passé",
    aspect: "compound",
  },
  // Infinitif
  {
    mode: "infinitive",
    tense: "infinitive-present",
    modeLabel: "Infinitif",
    tenseLabel: "Présent",
    aspect: "simple",
  },
  {
    mode: "infinitive",
    tense: "infinitive-past",
    modeLabel: "Infinitif",
    tenseLabel: "Passé",
    aspect: "compound",
    synthetic: true,
  },
  // Participe
  {
    mode: "participle",
    tense: "present-participle",
    modeLabel: "Participe",
    tenseLabel: "Présent",
    aspect: "simple",
  },
  {
    mode: "participle",
    tense: "past-participle",
    modeLabel: "Participe",
    tenseLabel: "Passé",
    aspect: "compound",
  },
] as const;

export type ConjugationPersonRow = {
  pronoun: string;
  pronounIndex: number;
  form: string;
};

export type ConjugationTable = ConjugationSlot & {
  rows: ConjugationPersonRow[];
};

export type VerbGroupId = 1 | 2 | 3;

export type VerbConjugationPayload = {
  infinitive: string;
  auxiliary: string | null;
  template: string | null;
  /** 1er / 2e / 3e groupe (classification scolaire). */
  group: VerbGroupId;
  groupLabel: string;
  tables: ConjugationTable[];
};

export type PracticeAspectFilter = "simple" | "compound" | "both";

export type PracticeFormat = "form" | "cloze";

export type PracticeQuestion = {
  id: string;
  infinitive: string;
  mode: ConjugationModeId;
  tense: string;
  modeLabel: string;
  tenseLabel: string;
  pronoun: string;
  expected: string;
  /** Cloze only: text before the blank. */
  sentenceBefore?: string;
  /** Cloze only: text after the blank (often includes `(infinitive)` hint). */
  sentenceAfter?: string;
};

/** Classification scolaire FR à partir de l’infinitif + template Verbiste. */
export function classifyFrenchVerbGroup(
  infinitive: string,
  template: string | null | undefined,
): { group: VerbGroupId; groupLabel: string } {
  const inf = String(infinitive ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
  const t = String(template ?? "").trim().toLowerCase();

  // 2e groupe : modèle « finir » (participe présent en -issant).
  if (t === "fin:ir") {
    return { group: 2, groupLabel: "2e groupe" };
  }

  // 1er groupe : -er sauf « aller » (3e groupe).
  if (inf === "aller" || t === ":aller") {
    return { group: 3, groupLabel: "3e groupe" };
  }
  if (inf.endsWith("er")) {
    return { group: 1, groupLabel: "1er groupe" };
  }

  return { group: 3, groupLabel: "3e groupe" };
}

export type ConjugationSearchHit = {
  infinitive: string;
  match: "infinitive" | "form";
  matchedForm?: string;
};

export function normalizeConjugationQuery(value: string): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ");
}

/**
 * Verbiste / conjugation-fr uses `i` (and pronounIndex -1) as a placeholder for
 * impersonal slots (infinitive, participles) — not a French pronoun.
 * Imperative rows often ship with an empty pronoun; recover tu/nous/vous from index.
 */
export function displayPronounForRow(pronoun: string, pronounIndex: number): string {
  const raw = String(pronoun ?? "").trim();
  if (pronounIndex < 0 || raw.toLowerCase() === "i") return "";
  if (raw) return raw;
  if (pronounIndex === 1) return "tu";
  if (pronounIndex === 3) return "nous";
  if (pronounIndex === 4) return "vous";
  return "";
}

function foldLetter(ch: string): string {
  return ch
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function commonPrefixLen(a: string, b: string): number {
  const n = Math.min(a.length, b.length);
  let i = 0;
  while (i < n && foldLetter(a[i]!) === foldLetter(b[i]!)) i += 1;
  return i;
}

function infinitiveStem(infinitive: string): string {
  const inf = infinitive.trim();
  return inf.replace(/(?:er|ir|re|oir)$/iu, "") || inf.slice(0, Math.max(1, inf.length - 2));
}

function splitToken(infinitive: string, token: string): { base: string; hard: string } {
  if (!token) return { base: "", hard: "" };
  const stem = infinitiveStem(infinitive);
  let len = commonPrefixLen(token, stem);
  if (len === token.length && token.length > 1) len = Math.max(1, token.length - 1);
  if (len === 0) return { base: "", hard: token };
  return { base: token.slice(0, len), hard: token.slice(len) };
}

/** Same hard-ending split as client Verbox highlight (for practice sampling). */
export function splitHardConjugationForm(
  infinitive: string,
  form: string,
): { base: string; hard: string } {
  const trimmed = String(form ?? "").trim();
  if (!trimmed) return { base: "", hard: "" };

  const parts = trimmed.split(/(\s+)/);
  if (parts.length === 1) return splitToken(infinitive, trimmed);

  let lastWordIdx = -1;
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    if (parts[i] && !/^\s+$/.test(parts[i]!)) {
      lastWordIdx = i;
      break;
    }
  }
  if (lastWordIdx < 0) return { base: trimmed, hard: "" };

  const split = splitToken(infinitive, parts[lastWordIdx]!);
  const head = parts.slice(0, lastWordIdx).join("");
  return { base: head + split.base, hard: split.hard };
}

export function formHasHardEnding(infinitive: string, form: string): boolean {
  return Boolean(splitHardConjugationForm(infinitive, form).hard);
}
