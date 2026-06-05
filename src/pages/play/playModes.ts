/**
 * Modes de jeu vocabulaire — designs **séparés** (ne pas mélanger les styles sans nouveau scope CSS).
 *
 * | Jeu         | Catégorie | Route     | Fond `AppLayout` |
 * |-------------|-----------|-----------|------------------|
 * | **WordChest** | Tester  | `/defi/`  | Nuit             |
 * | **Swipe**     | Apprendre | `/swipe/` | Brand léger      |
 *
 * `/play/:id` redirige vers `/swipe/:id` (ancien lien flashcards).
 *
 * Classes sur la carte externe : {@link PLAY_CARD_MODE_CLASS}.
 */

import { VOCAB_GAMES, type VocabPlayModeKey } from "../../gameCatalog";

export const PLAY_MODES = VOCAB_GAMES.map((g) => ({
  key: g.key,
  label: g.label,
  pathPrefix: g.pathPrefix,
}));

export type PlayModeKey = VocabPlayModeKey;

export const PLAY_CARD_MODE_CLASS = {
  defiOuter: "lexigo-play-card--defi-outer",
  swipe: "lexigo-play-card--swipe",
} as const;

export function isDefiPlayPath(pathname: string): boolean {
  return pathname.startsWith("/defi/");
}

export function isSwipePlayPath(pathname: string): boolean {
  return pathname.startsWith("/swipe/") || pathname.startsWith("/apword/");
}

export function isAnyPlayPath(pathname: string): boolean {
  return isDefiPlayPath(pathname) || isSwipePlayPath(pathname);
}

export function playModeKeyFromPath(pathname: string): PlayModeKey | undefined {
  if (isDefiPlayPath(pathname)) return "defi";
  if (isSwipePlayPath(pathname)) return "swipe";
  return undefined;
}

/** Identifiant de liste depuis `/play/:id`, `/defi/:id` ou `/swipe/:id` (décodé une fois). */
export function playVocabListIdFromPath(pathname: string): string | undefined {
  for (const prefix of ["/play/", "/defi/", "/swipe/", "/apword/"] as const) {
    if (!pathname.startsWith(prefix)) continue;
    const rest = pathname.slice(prefix.length);
    const idPart = rest.split(/[/?#]/)[0];
    if (!idPart) return undefined;
    try {
      return decodeURIComponent(idPart);
    } catch {
      return idPart;
    }
  }
  return undefined;
}
