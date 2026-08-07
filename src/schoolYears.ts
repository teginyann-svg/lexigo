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

function isSchoolYearValue(value: string): value is SchoolYearValue {
  return (SCHOOL_YEAR_VALUES as readonly string[]).includes(value);
}

/** Parse une ou plusieurs années (stockage « 6,8,9 » ou tableau formulaire). */
export function parseSchoolYears(value: string | string[] | undefined | null): SchoolYearValue[] {
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(isSchoolYearValue);
  }
  const raw = String(value ?? "").trim();
  if (!raw) return [];
  return raw
    .split(/[,;]+/)
    .map((part) => part.trim().replace(/ème$/i, ""))
    .filter(isSchoolYearValue);
}

/** Sérialise pour API / base (ordre Harmos croissant, Gymnase en dernier). */
export function serializeSchoolYears(years: string | string[] | undefined | null): string {
  const unique = [...new Set(parseSchoolYears(years))];
  unique.sort((a, b) => {
    if (a === "Gymnase") return 1;
    if (b === "Gymnase") return -1;
    return Number(a) - Number(b);
  });
  return unique.join(",");
}

/** Une liste sans année renseignée correspond à toutes les années. */
export function schoolYearListIncludes(listAnnee: string | undefined, year: string | undefined): boolean {
  const years = parseSchoolYears(listAnnee);
  if (years.length === 0) return true;
  const target = String(year ?? "")
    .trim()
    .replace(/ème$/i, "");
  if (!target) return true;
  return years.some((y) => y === target || (target === "Gymnase" && y === "Gymnase"));
}

export function formatSchoolYearsDisplay(value: string | undefined): string {
  const years = parseSchoolYears(value);
  if (years.length === 0) return "—";
  return years.map((y) => formatSchoolYearLabel(y)).join(", ");
}
