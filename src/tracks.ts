/** Filières pour filtrer les mots au jeu (aligné sur les niveaux Harmos VG / VP). */
export const PLAY_TRACK_VALUES = ["VG 1", "VG 2", "VP"] as const;

export type PlayTrack = (typeof PLAY_TRACK_VALUES)[number];

export const PLAY_TRACK_OPTIONS: { value: PlayTrack; label: string }[] = [
  { value: "VG 1", label: "VG1" },
  { value: "VG 2", label: "VG2" },
  { value: "VP", label: "VP" },
];

function isPlayTrack(value: string): value is PlayTrack {
  return (PLAY_TRACK_VALUES as readonly string[]).includes(value);
}

/** Alias URL / anciennes données (« VG » = les deux voies générales). */
function expandTrackToken(token: string): PlayTrack[] {
  const raw = token.trim();
  if (!raw) return [];
  if (raw === "VG") return ["VG 1", "VG 2"];
  if (raw === "VG1") return ["VG 1"];
  if (raw === "VG2") return ["VG 2"];
  if (isPlayTrack(raw)) return [raw];
  return [];
}

/** Parse stockage « VG 1,VP » ou tableau formulaire. */
export function parseTracks(value: string | string[] | undefined | null): PlayTrack[] {
  const parts = Array.isArray(value)
    ? value.map((v) => String(v))
    : String(value ?? "")
        .trim()
        .split(/[,;]+/)
        .map((p) => p.trim())
        .filter(Boolean);

  const unique = new Set<PlayTrack>();
  for (const part of parts) {
    for (const t of expandTrackToken(part)) unique.add(t);
  }
  return [...unique].sort((a, b) => PLAY_TRACK_VALUES.indexOf(a) - PLAY_TRACK_VALUES.indexOf(b));
}

export function serializeTracks(tracks: string | string[] | undefined | null): string {
  const unique = parseTracks(tracks);
  return unique.join(",");
}

export function parsePlayTrackParam(value: string | null | undefined): PlayTrack | null {
  const expanded = expandTrackToken(String(value ?? "").trim());
  return expanded.length === 1 ? expanded[0]! : null;
}

/** Filières effectives d'une entrée (héritage liste si entrée non taguée). */
export function resolveEntryTracks(
  entryTracks: string | undefined,
  listTracks: string | undefined,
): PlayTrack[] {
  const entry = parseTracks(entryTracks);
  if (entry.length > 0) return entry;
  const list = parseTracks(listTracks);
  if (list.length > 0) return list;
  return [...PLAY_TRACK_VALUES];
}

export function entryMatchesPlayTrack(
  entryTracks: string | undefined,
  listTracks: string | undefined,
  playTrack: PlayTrack | null,
): boolean {
  if (!playTrack) return true;
  return resolveEntryTracks(entryTracks, listTracks).includes(playTrack);
}

export function formatTracksDisplay(value: string | undefined): string {
  const tracks = parseTracks(value);
  if (tracks.length === 0) return "VG1, VG2, VP";
  return tracks.map((t) => PLAY_TRACK_OPTIONS.find((o) => o.value === t)?.label ?? t).join(", ");
}
