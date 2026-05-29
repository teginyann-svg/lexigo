export const MAX_ACTIVE_CHILDREN = 3;

export const CHILD_LANGUAGE_OPTIONS = ["Allemand", "Anglais", "Français", "Italien"] as const;

export type ChildLanguage = (typeof CHILD_LANGUAGE_OPTIONS)[number];

export const HARMOS_YEAR_OPTIONS = [6, 7, 8, 9, 10, 11] as const;

export function formatHarmosYear(year: number): string {
  return `${year}e Harmos`;
}

export function childApiErrorMessage(body: unknown, fallback: string): string {
  if (body && typeof body === "object" && "message" in body && typeof body.message === "string") {
    return body.message;
  }
  if (body && typeof body === "object" && "error" in body) {
    const code = body.error;
    if (code === "CHILD_LIMIT_REACHED") {
      return "Limite atteinte : 3 enfants actifs maximum.";
    }
    if (code === "VALIDATION_ERROR") {
      return "message" in body && typeof body.message === "string" ? body.message : "Données invalides";
    }
  }
  return fallback;
}
