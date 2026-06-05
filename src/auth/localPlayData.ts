/**
 * Données locales de jeu (navigateur) — module Lexigo et autres.
 *
 * Règle produit : aucune expiration automatique en usage normal.
 * Purge uniquement à la fermeture de compte (ou déconnexion explicite « oublier cet appareil »).
 */

export const LOCAL_STORAGE_KEYS = {
  household: "lexigo-household",
  parentLogin: "lexigo-parent-login",
  swipeProgress: "lexigo-swipe-progress",
  swipeProgressLegacy: "lexigo-apword-progress",
} as const;

export const SESSION_STORAGE_KEYS = {
  childSession: "lexigo-child-session",
} as const;

/** Appelé quand le compte parent est fermé ou l’appareil est réinitialisé volontairement. */
export function clearAllLocalPlayData(): void {
  try {
    for (const key of Object.values(LOCAL_STORAGE_KEYS)) {
      localStorage.removeItem(key);
    }
    for (const key of Object.values(SESSION_STORAGE_KEYS)) {
      sessionStorage.removeItem(key);
    }
  } catch {
    // localStorage indisponible
  }
}
