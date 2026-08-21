/** Curated Microsoft Edge neural voices for Dictées (fr). */

export type EdgeDictationVoice = {
  /** Edge voice short name, e.g. `fr-FR-DeniseNeural`. */
  id: string;
  /** Short label for the Select. */
  label: string;
  /** BCP-47 locale. */
  lang: string;
};

/** Default voice when « Auto » or unknown saved name. */
export const DEFAULT_EDGE_DICTATION_VOICE_ID = "fr-FR-DeniseNeural";

/**
 * French Microsoft Edge Read Aloud voices used in Dictées.
 * These work via the API in any browser (not only Edge).
 */
export const EDGE_DICTATION_VOICES: readonly EdgeDictationVoice[] = [
  { id: "fr-FR-DeniseNeural", label: "Denise (France)", lang: "fr-FR" },
  { id: "fr-FR-EloiseNeural", label: "Éloïse (France)", lang: "fr-FR" },
  { id: "fr-FR-HenriNeural", label: "Henri (France)", lang: "fr-FR" },
  {
    id: "fr-FR-RemyMultilingualNeural",
    label: "Rémy (France, multilingue)",
    lang: "fr-FR",
  },
  {
    id: "fr-FR-VivienneMultilingualNeural",
    label: "Vivienne (France, multilingue)",
    lang: "fr-FR",
  },
  { id: "fr-CA-SylvieNeural", label: "Sylvie (Canada)", lang: "fr-CA" },
  { id: "fr-CA-JeanNeural", label: "Jean (Canada)", lang: "fr-CA" },
  { id: "fr-CA-AntoineNeural", label: "Antoine (Canada)", lang: "fr-CA" },
  { id: "fr-BE-CharlineNeural", label: "Charline (Belgique)", lang: "fr-BE" },
  { id: "fr-BE-GerardNeural", label: "Gérard (Belgique)", lang: "fr-BE" },
  { id: "fr-CH-ArianeNeural", label: "Ariane (Suisse)", lang: "fr-CH" },
  { id: "fr-CH-FabriceNeural", label: "Fabrice (Suisse)", lang: "fr-CH" },
] as const;

const EDGE_VOICE_IDS = new Set(EDGE_DICTATION_VOICES.map((v) => v.id));

export function isEdgeDictationVoiceId(value: string): boolean {
  return EDGE_VOICE_IDS.has(value);
}

export function resolveEdgeDictationVoiceId(voiceName: string): string {
  if (voiceName && isEdgeDictationVoiceId(voiceName)) return voiceName;
  return DEFAULT_EDGE_DICTATION_VOICE_ID;
}

export function edgeDictationVoiceLabel(voiceId: string): string {
  return (
    EDGE_DICTATION_VOICES.find((v) => v.id === voiceId)?.label ??
    EDGE_DICTATION_VOICES[0]!.label
  );
}
