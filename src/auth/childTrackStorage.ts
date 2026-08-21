import type { PlayTrack } from "../tracks";
import { parsePlayTrackParam } from "../tracks";

const KEY_PREFIX = "lexigo:child-play-track:";

export function getChildPlayTrack(childId: string): PlayTrack | null {
  if (typeof window === "undefined") return null;
  try {
    return parsePlayTrackParam(window.localStorage.getItem(`${KEY_PREFIX}${childId}`));
  } catch {
    return null;
  }
}

export function setChildPlayTrack(childId: string, track: PlayTrack): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`${KEY_PREFIX}${childId}`, track);
}
