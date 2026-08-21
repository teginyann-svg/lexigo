import type { ReactNode } from "react";

/**
 * Emphase pédagogique dans les cours Textes / Grammaire :
 * - `**mot**` → gras
 * - `*mot*` → italique (exemples de phrases)
 * Pas de markdown complet.
 */
export function renderTextesEmphasis(text: string): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

/** Texte brut pour TTS / accessibilité (retire `**…**` et `*…*`). */
export function stripTextesEmphasis(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1");
}
