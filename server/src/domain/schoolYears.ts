const SCHOOL_YEAR_VALUES = new Set(["6", "7", "8", "9", "10", "11", "Gymnase"]);

function parseSchoolYears(value: string | undefined | null): string[] {
  const raw = String(value ?? "").trim();
  if (!raw) return [];
  return raw
    .split(/[,;]+/)
    .map((part) => part.trim().replace(/ème$/i, ""))
    .filter((part) => SCHOOL_YEAR_VALUES.has(part));
}

/** Une liste sans année renseignée correspond à toutes les années. */
export function schoolYearListIncludes(listAnnee: string | undefined, year: string | undefined): boolean {
  const years = parseSchoolYears(listAnnee);
  if (years.length === 0) return true;
  const target = String(year ?? "")
    .trim()
    .replace(/ème$/i, "");
  if (!target) return true;
  return years.includes(target);
}
