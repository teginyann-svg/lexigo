import type { VocabEntry } from "../api/types";
import { entryMatchesPlayTrack, type PlayTrack } from "../tracks";

export function filterEntriesForPlayTrack(
  entries: readonly VocabEntry[],
  listTracks: string | undefined,
  playTrack: PlayTrack | null,
): VocabEntry[] {
  if (!playTrack) return [...entries];
  return entries.filter((e) => entryMatchesPlayTrack(e.tracks, listTracks, playTrack));
}
