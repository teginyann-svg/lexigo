import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;
let tlsInsecureApplied = false;

function applyDevTlsWorkaround(): void {
  if (tlsInsecureApplied || process.env.SUPABASE_TLS_INSECURE !== "1") return;
  tlsInsecureApplied = true;
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
  console.warn(
    "[supabase] SUPABASE_TLS_INSECURE=1 — vérification TLS désactivée (dev local uniquement).",
  );
}

export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;

  if (!client) {
    applyDevTlsWorkaround();
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

export function requireSupabaseAdmin(): SupabaseClient {
  const sb = getSupabaseAdmin();
  if (!sb) {
    throw new Error(
      "Supabase admin: définis SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY dans .env",
    );
  }
  return sb;
}
