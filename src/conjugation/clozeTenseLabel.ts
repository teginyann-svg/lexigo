/**
 * Temps / mode pour un trou Verbox Phrases (lookup statique — pas de conjugation-fr côté client).
 */

import { CLOZE_TENSE_LABELS } from "./classicClozeTenseLabels";

function tenseKey(hint: string, expected: string): string {
  return `${String(hint ?? "").trim()}|${String(expected ?? "").trim()}`;
}

/** Label FR (ex. « Imparfait ») pour l’infinitif + forme attendue. */
export function clozeTenseLabel(hint: string, expected: string): string | undefined {
  return CLOZE_TENSE_LABELS[tenseKey(hint, expected)];
}
