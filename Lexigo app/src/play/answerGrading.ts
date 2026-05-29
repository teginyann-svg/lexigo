import type { CorrectionRules } from "../api/types";

/** Aligné sur l’édition (ListEditPage) quand la liste n’a pas encore de clé. */
export const DEFAULT_CORRECTION_RULES: CorrectionRules = {
  trim: false,
  caseSensitive: false,
  ignoreAccents: false,
  ignorePunctuation: false,
  fuzzyMode: "exact",
};

export function mergePlayCorrectionRules(raw: Partial<CorrectionRules> | undefined | null): CorrectionRules {
  return { ...DEFAULT_CORRECTION_RULES, ...(raw ?? {}) };
}

/**
 * Découpe `forms` en variantes acceptées (une ligne = une variante, après trim).
 */
export function alternatesFromForms(forms: string | undefined): string[] {
  if (!forms) return [];
  return forms
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Normalisation « ignorer les accents » : cohérente pour français, allemand, anglais, italien, latin.
 * - NFKC : formes de compatibilité (ex. ligature typographique ﬁ → fi).
 * - NFKD + retrait des marques combinantes : é→e, à→a, ü→u, macrons (latin ā ē…), italien ò ù, etc.
 * - Ligatures œ/Œ → oe, æ/Æ → ae (NFKD ne les éclate pas sur tous les moteurs).
 * - Eszett allemand ß/ẞ → ss (équivalent usuel Straße / Strasse ; ẞ avant casse si besoin).
 */
function stripAccentsAndCompatibility(s: string): string {
  let t = s.normalize("NFKC");
  t = t.normalize("NFKD").replace(/\p{M}/gu, "");
  t = t.replace(/\u1e9e/g, "SS").replace(/\u00df/g, "ss");
  t = t.replace(/\u0152/g, "OE").replace(/\u0153/g, "oe");
  t = t.replace(/\u00c6/g, "AE").replace(/\u00e6/g, "ae");
  return t;
}

/** Garde lettres, chiffres et espaces ; espaces consécutifs fusionnés. */
function stripPunctuationForCompare(s: string): string {
  return s.replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ");
}

/**
 * Normalisation pour comparaison : ordre fixe
 * 1) ponctuation si rules.ignorePunctuation
 * 2) trim si rules.trim
 * 3) casse si !rules.caseSensitive
 * 4) accents / ligatures / ß si rules.ignoreAccents
 */
export function normalizeForGrading(s: string, rules: CorrectionRules): string {
  let t = s;
  if (rules.ignorePunctuation) t = stripPunctuationForCompare(t);
  if (rules.trim) t = t.trim();
  if (!rules.caseSensitive) t = t.toLocaleLowerCase("und");
  if (rules.ignoreAccents) t = stripAccentsAndCompatibility(t);
  return t;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const row = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) row[j] = j;
  for (let i = 1; i <= m; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = row[j];
      const c = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + c);
      prev = tmp;
    }
  }
  return row[n]!;
}

/**
 * Seuil de distance : ceil(ratio * maxLen), minimum 1 pour permettre une typo sur mots courts.
 */
function maxLevDistance(maxLen: number, ratio: number): number {
  return Math.max(1, Math.ceil(ratio * maxLen));
}

function matchesFuzzy(normalizedUser: string, normalizedExpected: string, mode: CorrectionRules["fuzzyMode"]): boolean {
  if (normalizedUser === normalizedExpected) return true;
  const modeSafe = mode ?? "exact";
  if (modeSafe === "exact") return false;

  const uLen = normalizedUser.length;
  const eLen = normalizedExpected.length;
  const maxLen = Math.max(uLen, eLen);
  if (maxLen === 0) return true;

  if (modeSafe === "lev10" || modeSafe === "lev40") {
    const ratio = modeSafe === "lev10" ? 0.1 : 0.4;
    const maxDist = maxLevDistance(maxLen, ratio);
    return levenshtein(normalizedUser, normalizedExpected) <= maxDist;
  }

  /* jaroWinkler */
  return jaroWinklerSimilarity(normalizedUser, normalizedExpected) >= JW_THRESHOLD;
}

/** Seuil « mode dyslexie » : similarité élevée sans être identique. */
const JW_THRESHOLD = 0.88;

function jaroDistance(s1: string, s2: string): number {
  if (s1 === s2) return 1;
  const len1 = s1.length;
  const len2 = s2.length;
  if (!len1 || !len2) return 0;
  const matchDistance = Math.floor(Math.max(len1, len2) / 2) - 1;
  const s1Matches = new Array<boolean>(len1).fill(false);
  const s2Matches = new Array<boolean>(len2).fill(false);
  let matches = 0;
  for (let i = 0; i < len1; i++) {
    const start = Math.max(0, i - matchDistance);
    const end = Math.min(i + matchDistance + 1, len2);
    for (let j = start; j < end; j++) {
      if (s2Matches[j] || s1[i] !== s2[j]) continue;
      s1Matches[i] = true;
      s2Matches[j] = true;
      matches++;
      break;
    }
  }
  if (!matches) return 0;
  let t = 0;
  let k = 0;
  for (let i = 0; i < len1; i++) {
    if (!s1Matches[i]) continue;
    while (!s2Matches[k]) k++;
    if (s1[i] !== s2[k]) t++;
    k++;
  }
  t /= 2;
  return (matches / len1 + matches / len2 + (matches - t) / matches) / 3;
}

function jaroWinklerSimilarity(s1: string, s2: string): number {
  const j = jaroDistance(s1, s2);
  if (j < 0.7) return j;
  let l = 0;
  const maxL = 4;
  while (l < maxL && l < s1.length && l < s2.length && s1[l] === s2[l]) l++;
  const p = 0.1;
  return j + l * p * (1 - j);
}

export type GradeAnswerResult = { ok: boolean };

/**
 * Indique si la réponse utilisateur est acceptée par rapport à la bonne réponse et aux variantes `forms`.
 */
export function gradeAnswer(
  userInput: string,
  expectedPrimary: string,
  alternates: string[],
  rules: CorrectionRules,
): GradeAnswerResult {
  const r = mergePlayCorrectionRules(rules);
  const nu = normalizeForGrading(userInput, r);
  if (!nu.trim()) return { ok: false };

  const candidates = [expectedPrimary, ...alternates];
  for (const c of candidates) {
    const raw = String(c ?? "");
    if (!raw.trim()) continue;
    const ne = normalizeForGrading(raw, r);
    if (matchesFuzzy(nu, ne, r.fuzzyMode)) return { ok: true };
  }
  return { ok: false };
}
