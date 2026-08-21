import type { PlayTrack } from "../tracks";
import { parsePlayTrackParam } from "../tracks";

const KEY_PREFIX = "lexigo:user-play-track:";

export type UserPlayTrackScope = {
  classeKey: string;
  subject: string;
};

function storageKey(scope: UserPlayTrackScope): string {
  const classe = String(scope.classeKey ?? "").trim() || "_";
  const subject = String(scope.subject ?? "").trim() || "_";
  return `${KEY_PREFIX}${classe}:${subject}`;
}

export function getUserPlayTrack(scope: UserPlayTrackScope): PlayTrack | null {
  if (typeof window === "undefined") return null;
  try {
    return parsePlayTrackParam(window.localStorage.getItem(storageKey(scope)));
  } catch {
    return null;
  }
}

export function setUserPlayTrack(scope: UserPlayTrackScope, track: PlayTrack): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKey(scope), track);
}
