/** Années scolaires Harmos (listes admin, filtres catalogue, profils enfants). */
export const SCHOOL_YEAR_VALUES = ["6", "7", "8", "9", "10", "11", "Gymnase"] as const;

export type SchoolYearValue = (typeof SCHOOL_YEAR_VALUES)[number];

const SCHOOL_YEAR_LABELS: Record<SchoolYearValue, string> = {
  "6": "6ème",
  "7": "7ème",
  "8": "8ème",
  "9": "9ème",
  "10": "10ème",
  "11": "11ème",
  Gymnase: "Gymnase",
};

export const SCHOOL_YEAR_OPTIONS = SCHOOL_YEAR_VALUES.map((value) => ({
  value,
  label: SCHOOL_YEAR_LABELS[value],
}));

/** Années numériques Harmos (sans « Gymnase ») — profils enfants. */
export const HARMOS_YEAR_NUMBERS = [6, 7, 8, 9, 10, 11] as const;

export type HarmosYearNumber = (typeof HARMOS_YEAR_NUMBERS)[number];

export function formatHarmosYear(year: number): string {
  if (year >= 6 && year <= 11) return `${year}ème`;
  return String(year);
}

export function formatSchoolYearLabel(value: string | undefined): string {
  const key = String(value ?? "").trim() as SchoolYearValue;
  return SCHOOL_YEAR_LABELS[key] ?? (value || "—");
}
