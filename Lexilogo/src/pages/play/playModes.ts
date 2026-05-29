/**
 * Modes de jeu — designs **séparés** (ne pas mélanger les styles sans nouveau scope CSS).
 *
 * | Mode      | Route     | Fond `AppLayout` | Coque carte   |
 * |-----------|-----------|------------------|---------------|
 * | **Défi**  | `/defi/`  | Nuit             | Violet / bleu |
 * | **Swipe** | `/swipe/` | Brand léger      | Carte blanche |
 *
 * `/play/:id` redirige vers `/swipe/:id` (ancien lien flashcards).
 *
 * Classes sur la carte externe : {@link PLAY_CARD_MODE_CLASS}.
 */

export const PLAY_MODES = [
  { key: "defi", label: "Défi", pathPrefix: "/defi/" },
  { key: "swipe", label: "Swipe", pathPrefix: "/swipe/" },
] as const;

export type PlayModeKey = (typeof PLAY_MODES)[number]["key"];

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
