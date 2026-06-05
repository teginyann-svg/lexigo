/** Message d'aide quand Node ne valide pas le certificat Supabase (souvent en local sur macOS). */
export function supabaseTlsHint(cause: unknown): string {
  const code =
    cause && typeof cause === "object" && "code" in cause
      ? String((cause as { code: unknown }).code)
      : "";
  if (code !== "UNABLE_TO_GET_ISSUER_CERT_LOCALLY") return "";
  return [
    " — connexion TLS vers Supabase refusée (certificat non reconnu).",
    "Options dev : redémarrer `npm run server:dev` ;",
    "ajouter `LEXIGO_USE_JSON_STORE=1` dans `.env` ;",
    "ou `SUPABASE_TLS_INSECURE=1` (désactive la vérif. SSL, dev uniquement) ;",
    "ou `NODE_EXTRA_CA_CERTS` vers les certificats système.",
  ].join(" ");
}

export function wrapSupabaseStoreError(op: string, err: unknown): Error {
  if (err && typeof err === "object" && "message" in err) {
    const msg = String((err as { message: unknown }).message);
    const cause = "cause" in err ? (err as { cause: unknown }).cause : undefined;
    return new Error(`lexigo_lists ${op}: ${msg}${supabaseTlsHint(cause)}`);
  }
  return new Error(`lexigo_lists ${op}: ${String(err)}`);
}
