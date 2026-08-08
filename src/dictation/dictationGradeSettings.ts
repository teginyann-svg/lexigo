import type { CorrectionRules } from "../api/types";

const STORAGE_KEY = "lexigo.dictation.correctionRules.v2";

/**
 * Dictées: all tolerances off by default (strict orthographe).
 * Note: list play uses `DEFAULT_CORRECTION_RULES` where case is ignored by default.
 */
export const DEFAULT_DICTATION_CORRECTION_RULES: CorrectionRules = {
  trim: false,
  caseSensitive: true,
  ignoreAccents: false,
  ignorePunctuation: false,
  fuzzyMode: "exact",
};

export function mergeDictationCorrectionRules(
  raw: Partial<CorrectionRules> | undefined | null,
): CorrectionRules {
  return { ...DEFAULT_DICTATION_CORRECTION_RULES, ...(raw ?? {}) };
}

export function loadDictationCorrectionRules(): CorrectionRules {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DICTATION_CORRECTION_RULES };
    const parsed = JSON.parse(raw) as Partial<CorrectionRules>;
    return mergeDictationCorrectionRules(parsed);
  } catch {
    return { ...DEFAULT_DICTATION_CORRECTION_RULES };
  }
}

export function saveDictationCorrectionRules(rules: CorrectionRules): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(mergeDictationCorrectionRules(rules)),
    );
  } catch {
    // Ignore quota / private mode.
  }
}
