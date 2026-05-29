/**
 * Libellés / points / couleurs partagés avec `PlayGameSummary` (React).
 * Aucune dépendance React.
 */

export const POINTS_PER_CORRECT = 50;
export const POINTS_PER_WRONG = 50;

/** 1ʳᵉ stat du résumé (donut / cumul maîtrise) — même libellé que l’app Ant Design. */
export const PLAY_STAT_TITLE_SCORE_OVER_TOTAL = "Nombre de justes / total de questions.";

export const PLAY_STAT_TITLE_COINS = "Solde de pièces";

export const PLAY_STAT_TITLE_STREAK = "Nombre de réponses justes d'affilée.";

export const PLAY_GAME_SUMMARY_HEADING_CONSEIL = "Conseil";

export function playGameSummaryConseilMistakesLine(mistakesCount: number): string {
  return `Tu as ${mistakesCount} carte${mistakesCount === 1 ? "" : "s"} à retravailler. Utilise « Refaire les erreurs » pour une session ciblée.`;
}

export const PLAY_GAME_SUMMARY_CONSEIL_NO_MISTAKES =
  "Aucune erreur enregistrée sur cette partie. Tu peux relancer une session complète pour consolider tes mots.";

/**
 * Ordre logique des sections du résumé (`PlayGameSummary` dans `playShared.tsx`).
 * L’export HTML suit le même enchaînement pour rester aligné visuellement.
 */
export const PLAY_GAME_SUMMARY_SECTION_ORDER = [
  "synthesis",
  "scores",
  "detail",
  "illustration",
] as const;

export type PlayGameSummarySectionId = (typeof PLAY_GAME_SUMMARY_SECTION_ORDER)[number];

/** Anneau donut / cercle de réussite — mêmes seuils que `Progress` Ant Design côté React. */
export function playSuccessRingColor(rate: number): string {
  if (rate >= 80) return "#00C875";
  if (rate >= 50) return "#FDAB3D";
  return "#E2445C";
}
