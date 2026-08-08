import {
  DEFAULT_CONJUGATION_GRADE_OPTIONS,
  type ConjugationGradeOptions,
} from "./normalizeAnswer";

const STORAGE_KEY = "lexigo.conjugation.practice.gradeOptions";

export function loadPracticeGradeOptions(): ConjugationGradeOptions {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONJUGATION_GRADE_OPTIONS };
    const parsed = JSON.parse(raw) as Partial<ConjugationGradeOptions>;
    return {
      ignoreAccents: Boolean(parsed.ignoreAccents),
      ignoreCase: Boolean(parsed.ignoreCase),
      ignoreExtraSpaces: Boolean(parsed.ignoreExtraSpaces),
    };
  } catch {
    return { ...DEFAULT_CONJUGATION_GRADE_OPTIONS };
  }
}

export function savePracticeGradeOptions(options: ConjugationGradeOptions): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(options));
  } catch {
    // Ignore quota / private mode.
  }
}
