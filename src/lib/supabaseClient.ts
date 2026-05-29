import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, "") ?? "";
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  "";

let client: SupabaseClient | null = null;

function missingEnvMessage(): string {
  return (
    "Supabase: définis VITE_SUPABASE_URL et VITE_SUPABASE_PUBLISHABLE_KEY (ou VITE_SUPABASE_ANON_KEY) dans .env, puis redémarre `npm run dev`."
  );
}

/** Client Supabase singleton (auth + données). Null si .env incomplet. */
export function getSupabaseClient(): SupabaseClient | null {
  if (!supabaseUrl || !supabaseKey) return null;
  if (!client) {
    client = createClient(supabaseUrl, supabaseKey);
  }
  return client;
}

export function requireSupabaseClient(): SupabaseClient {
  const sb = getSupabaseClient();
  if (!sb) throw new Error(missingEnvMessage());
  return sb;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseKey);
}
