import type { PlayTrack } from "../tracks";
import { parsePlayTrackParam } from "../tracks";

const KEY = "lexigo:admin-play-track";

/**
 * Choix admin pour la session en cours.
 * - `undefined` : pas de choix via le lanceur admin
 * - `null` : toutes filières (pas de filtre)
 * - `VG 1` / `VG 2` / `VP` : filtre actif
 */
export function getAdminPlayTrackChoice(): PlayTrack | null | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (raw === null) return undefined;
    if (raw === "all" || raw === "") return null;
    const parsed = parsePlayTrackParam(raw);
    return parsed ?? null;
  } catch {
    return undefined;
  }
}

/** @deprecated Préférer getAdminPlayTrackChoice. */
export function getAdminPlayTrack(): PlayTrack | null {
  const choice = getAdminPlayTrackChoice();
  return choice === undefined ? null : choice;
}

export function setAdminPlayTrack(track: PlayTrack | null): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(KEY, track ?? "all");
}
