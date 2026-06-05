import type { AuthError } from "@supabase/supabase-js";

const MESSAGES: Record<string, string> = {
  "Invalid login credentials": "Email ou mot de passe incorrect.",
  "User already registered": "Un compte existe déjà avec cet email.",
  "Email not confirmed": "Confirme ton email avant de te connecter.",
  "Signup requires a valid password": "Mot de passe invalide (6 caractères minimum).",
  "Password should be at least 6 characters": "Mot de passe : 6 caractères minimum.",
  "Email rate limit exceeded": "Trop de demandes. Réessaie dans quelques minutes.",
  "For security purposes, you can only request this once every 60 seconds":
    "Patiente une minute avant de redemander un email.",
};

export function authErrorMessage(error: AuthError | Error | null | undefined): string {
  if (!error) return "Une erreur est survenue.";
  if (error.message in MESSAGES) return MESSAGES[error.message]!;
  if (error.message.toLowerCase().includes("invalid login")) {
    return "Email ou mot de passe incorrect.";
  }
  return error.message || "Une erreur est survenue.";
}
