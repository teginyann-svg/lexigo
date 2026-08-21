/** Fold accents / case / spaces for conjugation search. */
export function normalizeConjugationQuery(value: string): string {
  return normalizeConjugationForGrade(value, {
    ignoreAccents: true,
    ignoreCase: true,
    ignoreExtraSpaces: true,
  });
}

export type ConjugationGradeOptions = {
  /** Accept answers without matching accents (été ≈ ete). */
  ignoreAccents: boolean;
  /** Accept different capitalization. */
  ignoreCase: boolean;
  /** Trim and collapse repeated spaces. */
  ignoreExtraSpaces: boolean;
};

export const DEFAULT_CONJUGATION_GRADE_OPTIONS: ConjugationGradeOptions = {
  ignoreAccents: false,
  ignoreCase: false,
  ignoreExtraSpaces: false,
};

export function normalizeConjugationForGrade(
  value: string,
  options: ConjugationGradeOptions,
): string {
  let out = String(value ?? "");
  if (options.ignoreExtraSpaces) {
    out = out.trim().replace(/\s+/g, " ");
  }
  if (options.ignoreCase) {
    out = out.toLowerCase();
  }
  if (options.ignoreAccents) {
    out = out.normalize("NFD").replace(/\p{M}/gu, "");
  }
  return out;
}

export function gradeConjugationAnswer(
  answer: string,
  expected: string,
  options: ConjugationGradeOptions,
): boolean {
  return (
    normalizeConjugationForGrade(answer, options) ===
    normalizeConjugationForGrade(expected, options)
  );
}
