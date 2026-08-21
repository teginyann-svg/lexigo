import { getSupabaseAdmin } from "../lib/supabaseAdmin";

/** `true` si la colonne `tracks` existe sur `lexigo_lists` (migration 004). */
let listTracksColumnSupported: boolean | undefined;

export function listTracksColumnEnabled(): boolean {
  return listTracksColumnSupported !== false;
}

export async function initLexigoListsDbCapabilities(): Promise<void> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    listTracksColumnSupported = true;
    return;
  }

  const { error } = await sb.from("lexigo_lists").select("tracks").limit(1);
  if (!error) {
    listTracksColumnSupported = true;
    return;
  }

  if (/tracks/i.test(error.message)) {
    listTracksColumnSupported = false;
    return;
  }

  listTracksColumnSupported = true;
}
