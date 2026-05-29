/**
 * Petits utilitaires de mise en forme des métriques affichées dans Swipe
 * (rétention, précision). Aligné sur la palette Lexilogo (cf. règle UI).
 */

/**
 * Couleur sémantique d'un pourcentage 0..100.
 *   ≥ 80 → vert (success)
 *   50..79 → orange (warning)
 *   < 50 → rouge (danger)
 */
export function retentionColor(pct: number): string {
  if (pct >= 80) return "#00C875";
  if (pct >= 50) return "#FDAB3D";
  return "#E2445C";
}

/**
 * Calcule un pourcentage entier ; renvoie 0 si le dénominateur est nul.
 * Évite les "NaN%" dans l'UI quand aucun mot n'a encore été vu.
 */
export function pctOrZero(num: number, denom: number): number {
  if (denom <= 0) return 0;
  return Math.round((num / denom) * 100);
}
