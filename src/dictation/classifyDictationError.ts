export type DictationErrorKind =
  | "orthographe"
  | "grammaire"
  | "ponctuation"
  | "conjugaison";

export const DICTATION_ERROR_KIND_LABELS: Record<DictationErrorKind, string> = {
  orthographe: "Orthographe",
  grammaire: "Grammaire",
  ponctuation: "Ponctuation",
  conjugaison: "Conjugaison",
};

function stripPunctuation(s: string): string {
  return s.replace(/[^\p{L}\p{N}'’]/gu, "");
}

function foldAccents(s: string): string {
  return s.normalize("NFD").replace(/\p{M}/gu, "");
}

/** Letters/digits/apostrophe, lowercased, accents kept (for a/à, ou/où…). */
function coreKeepAccents(s: string): string {
  return stripPunctuation(s).toLocaleLowerCase("fr");
}

/** Letters only, accents folded, lowercased. */
function coreFolded(s: string): string {
  return foldAccents(stripPunctuation(s)).toLocaleLowerCase("fr");
}

function punctuationMarks(s: string): string {
  return s.replace(/[\p{L}\p{N}\s'’]/gu, "");
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const row = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) row[j] = j;
  for (let i = 1; i <= m; i++) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = row[j]!;
      const c = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + c);
      prev = tmp;
    }
  }
  return row[n]!;
}

/**
 * Homophones / confusions grammaticales — compared with accents kept.
 * Include both accented and folded spellings where useful.
 */
const HOMOPHONE_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["a", "à"],
  ["et", "est"],
  ["son", "sont"],
  ["on", "ont"],
  ["ce", "se"],
  ["ces", "ses"],
  ["cest", "sest"],
  ["c'est", "s'est"],
  ["ou", "où"],
  ["la", "là"],
  ["du", "dû"],
  ["sur", "sûr"],
  ["des", "dès"],
  ["sa", "ça"],
  ["ca", "ça"],
  ["quel", "quelle"],
  ["quels", "quelles"],
  ["tout", "tous"],
  ["toute", "toutes"],
  ["leur", "leurs"],
  ["mon", "ma"],
  ["ton", "ta"],
  ["son", "sa"],
  ["le", "la"],
  ["un", "une"],
  ["ce", "cet"],
  ["cet", "cette"],
  ["ce", "cette"],
  ["peu", "peux"],
  ["peut", "peux"],
  ["peut", "peu"],
  ["quand", "quant"],
  ["sans", "s'en"],
  ["ni", "n'y"],
];

function isHomophonePair(a: string, b: string): boolean {
  const x = coreKeepAccents(a);
  const y = coreKeepAccents(b);
  if (x === y) return false;
  for (const [p, q] of HOMOPHONE_PAIRS) {
    if ((x === p && y === q) || (x === q && y === p)) return true;
  }
  return false;
}

/** Plural / gender agreement on nouns-adjectives (not verb tense). */
function isAgreementDiff(aFold: string, bFold: string): boolean {
  if (aFold.length < 3 || bFold.length < 3) return false;
  const shorter = aFold.length <= bFold.length ? aFold : bFold;
  const longer = aFold.length <= bFold.length ? bFold : aFold;
  if (!longer.startsWith(shorter)) return false;
  const suffix = longer.slice(shorter.length);
  return suffix === "s" || suffix === "e" || suffix === "es" || suffix === "x";
}

/**
 * Verbal endings used only for conjugation (length ≥ 2).
 * Intentionally excludes bare e / s / t / a — those caused false positives.
 */
const VERB_ENDINGS = [
  "eraient",
  "assions",
  "issions",
  "ussions",
  "erions",
  "eriez",
  "erais",
  "erait",
  "eraient",
  "aient",
  "ions",
  "iez",
  "âmes",
  "âtes",
  "èrent",
  "îmes",
  "îtes",
  "irent",
  "ûmes",
  "ûtes",
  "urent",
  "ons",
  "ez",
  "ent",
  "ais",
  "ait",
  "ai",
  "as",
  "is",
  "it",
  "us",
  "ut",
  "er",
  "ir",
  "re",
].sort((a, b) => b.length - a.length);

function stripVerbEnding(folded: string): { stem: string; ending: string } {
  for (const ending of VERB_ENDINGS) {
    const e = foldAccents(ending);
    if (folded.length >= e.length + 3 && folded.endsWith(e)) {
      return { stem: folded.slice(0, -e.length), ending: e };
    }
  }
  return { stem: folded, ending: "" };
}

function looksLikeConjugationError(student: string, expected: string): boolean {
  const a = stripVerbEnding(coreFolded(student));
  const b = stripVerbEnding(coreFolded(expected));
  // Both must carry a real verbal ending (avoids peu/peut, maison/maisons).
  if (!a.ending || !b.ending) return false;
  if (a.ending === b.ending) return false;
  if (a.stem.length < 3 || b.stem.length < 3) return false;
  if (a.stem === b.stem) return true;
  const dist = levenshtein(a.stem, b.stem);
  const maxStem = Math.max(a.stem.length, b.stem.length);
  return dist <= 1 && maxStem >= 4;
}

/**
 * Heuristic error taxonomy for a mismatched student / expected token pair.
 */
export function classifyDictationError(
  student: string | null,
  expected: string | null,
): DictationErrorKind {
  if (student == null || expected == null) return "grammaire";

  const sKeep = coreKeepAccents(student);
  const eKeep = coreKeepAccents(expected);
  const sFold = coreFolded(student);
  const eFold = coreFolded(expected);
  const sPunct = punctuationMarks(student);
  const ePunct = punctuationMarks(expected);

  // 1) Same word letters+accents; only marks differ
  if (sKeep === eKeep && sPunct !== ePunct) return "ponctuation";

  // 2) Homophones / grammar confusions (a/à, et/est, sa/ça…)
  if (isHomophonePair(student, expected)) return "grammaire";

  // 3) Accents or casing only (été / ete, Maison / maison)
  if (sFold === eFold && sKeep !== eKeep) return "orthographe";
  if (sFold === eFold && sKeep === eKeep && student !== expected) {
    // case-only or invisible chars
    return "orthographe";
  }

  // 4) Conjugation (clear verbal endings on both sides)
  if (looksLikeConjugationError(student, expected)) return "conjugaison";

  // 5) Agreement (maison/maisons, bleu/bleue) — after conjugation check
  if (isAgreementDiff(sFold, eFold)) return "grammaire";

  // 6) Close letter typos → orthographe
  if (sFold && eFold) {
    const dist = levenshtein(sFold, eFold);
    const maxLen = Math.max(sFold.length, eFold.length);
    if (dist <= Math.max(2, Math.ceil(maxLen * 0.4))) return "orthographe";
  }

  return "orthographe";
}
