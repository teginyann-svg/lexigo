/**
 * Tableau pédagogique dans un cours Français (Grammaire, L’écrit…).
 * Cellules : emphase `**…**` / `*…*` comme le reste du cours.
 */

export type CourseLessonTable = {
  headers: readonly string[];
  rows: readonly (readonly string[])[];
};

export function courseTableSpeechText(table: CourseLessonTable): string {
  const headerLine = table.headers.join(", ");
  const rowLines = table.rows.map((row) => row.join(" — "));
  return [headerLine, ...rowLines].join(". ");
}
