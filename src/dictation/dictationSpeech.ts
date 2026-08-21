/** Free Microsoft Edge neural TTS helpers for Dictées (via API). */

import {
  isEdgeDictationVoiceId,
  resolveEdgeDictationVoiceId,
} from "./edgeVoices";

const STORAGE_KEY = "lexigo.dictation.speech.v4";

/**
 * Pause « entre phrases » calibrée pour l’écriture manuscrite :
 * début primaire (7–8 ans) ≈ 2–3 min/phrase ; fin primaire / collège (11–12 ans) ≈ 1–1,5 min.
 * Plage UI : 1–3 minutes.
 */
export const SENTENCE_PAUSE_MIN_MS = 60_000;
export const SENTENCE_PAUSE_MAX_MS = 180_000;
export const SENTENCE_PAUSE_STEP_MS = 15_000;

/** Pause entre deux lectures de la même phrase (5 s – 1 min). */
export const REPEAT_PAUSE_MIN_MS = 5_000;
export const REPEAT_PAUSE_MAX_MS = 60_000;
export const REPEAT_PAUSE_STEP_MS = 5_000;

export type DictationAdvanceMode = "auto" | "spacebar";

export type DictationSpeechSettings = {
  /** Edge voice id (`fr-FR-DeniseNeural`) or empty = Denise (auto). */
  voiceName: string;
  /** 0.6 – 1.1 typical for school dictation. */
  rate: number;
  /** Pause between different sentences, in ms (1–3 min). */
  pauseMs: number;
  /** Pause between repeats of the same sentence, in ms (5 s–1 min). */
  repeatPauseMs: number;
  /** How many times each sentence is read (1–3). */
  repeats: 1 | 2 | 3;
  /**
   * auto = enchaîne les phrases après la pause ;
   * spacebar = une phrase à la fois, barre d’espace pour la suivante.
   */
  advanceMode: DictationAdvanceMode;
};

const DEFAULT_SETTINGS: DictationSpeechSettings = {
  voiceName: "",
  rate: 1.1,
  pauseMs: 90_000,
  repeatPauseMs: 30_000,
  repeats: 2,
  advanceMode: "spacebar",
};

export function clampAdvanceMode(value: unknown): DictationAdvanceMode {
  return value === "auto" ? "auto" : "spacebar";
}

/** Recommended sentence pause for handwriting speed by app classe. */
export function defaultSentencePauseMs(classeKey: string | undefined): number {
  switch (classeKey) {
    case "6":
      return 150_000; // 2 min 30 — proche 7–8 / 8–10 ans
    case "7":
      return 120_000; // 2 min
    case "8":
      return 90_000; // 1 min 30 — 11–12 ans
    case "9":
      return 75_000;
    case "10":
      return 70_000;
    case "11":
      return 60_000; // 1 min
    default:
      return DEFAULT_SETTINGS.pauseMs;
  }
}

export function defaultRepeatPauseMs(classeKey: string | undefined): number {
  // Shorter than handwriting sentence pause — just enough before the re-read.
  switch (classeKey) {
    case "6":
    case "7":
      return 45_000;
    case "8":
    case "9":
      return 30_000;
    default:
      return 20_000;
  }
}

export function formatPauseDuration(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (min <= 0) return `${sec} s`;
  if (sec === 0) return `${min} min`;
  return `${min} min ${sec} s`;
}

export function handwritingPauseHint(classeKey: string | undefined): string {
  const advised = formatPauseDuration(defaultSentencePauseMs(classeKey));
  return `Écriture manuscrite : 2–3 min/phrase (7–8 ans) · 1–1,5 min (11–12 ans). Conseil pour ta classe : ${advised}.`;
}

export function loadDictationSpeechSettings(
  classeKey?: string | undefined,
): DictationSpeechSettings {
  const fallbackPause = defaultSentencePauseMs(classeKey);
  const fallbackRepeat = defaultRepeatPauseMs(classeKey);
  if (typeof window === "undefined") {
    return {
      ...DEFAULT_SETTINGS,
      pauseMs: fallbackPause,
      repeatPauseMs: fallbackRepeat,
    };
  }
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem("lexigo.dictation.speech.v3") ??
      window.localStorage.getItem("lexigo.dictation.speech.v2") ??
      window.localStorage.getItem("lexigo.dictation.speech.v1");
    if (!raw) {
      return {
        ...DEFAULT_SETTINGS,
        pauseMs: fallbackPause,
        repeatPauseMs: fallbackRepeat,
      };
    }
    const parsed = JSON.parse(raw) as Partial<DictationSpeechSettings>;
    const rawPause = Number(parsed.pauseMs);
    const rawRepeat = Number(parsed.repeatPauseMs);
    /** Anciens réglages en secondes (5–20 s) → conseils par classe. */
    const pauseMs =
      Number.isFinite(rawPause) && rawPause >= SENTENCE_PAUSE_MIN_MS
        ? clampPause(rawPause)
        : fallbackPause;
    const repeatPauseMs =
      Number.isFinite(rawRepeat) && rawRepeat >= REPEAT_PAUSE_MIN_MS
        ? clampRepeatPause(rawRepeat)
        : fallbackRepeat;
    const rawVoice =
      typeof parsed.voiceName === "string" ? parsed.voiceName : "";
    const rawRate = Number(parsed.rate);
    /** Ancien défaut 0.85 → nouveau défaut 1.1 (écoute continue scolaire). */
    const rate = !Number.isFinite(rawRate)
      ? DEFAULT_SETTINGS.rate
      : clampRate(rawRate === 0.85 ? DEFAULT_SETTINGS.rate : rawRate);
    return {
      voiceName: isEdgeDictationVoiceId(rawVoice) ? rawVoice : "",
      rate,
      pauseMs,
      repeatPauseMs,
      repeats: clampRepeats(Number(parsed.repeats) || DEFAULT_SETTINGS.repeats),
      advanceMode: clampAdvanceMode(parsed.advanceMode),
    };
  } catch {
    return {
      ...DEFAULT_SETTINGS,
      pauseMs: fallbackPause,
      repeatPauseMs: fallbackRepeat,
    };
  }
}

export function saveDictationSpeechSettings(settings: DictationSpeechSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* ignore quota */
  }
}

export function clampRate(rate: number): number {
  if (!Number.isFinite(rate)) return DEFAULT_SETTINGS.rate;
  return Math.min(1.1, Math.max(0.6, rate));
}

export function clampPause(ms: number): number {
  if (!Number.isFinite(ms)) return DEFAULT_SETTINGS.pauseMs;
  const stepped =
    Math.round(ms / SENTENCE_PAUSE_STEP_MS) * SENTENCE_PAUSE_STEP_MS;
  return Math.min(
    SENTENCE_PAUSE_MAX_MS,
    Math.max(SENTENCE_PAUSE_MIN_MS, stepped),
  );
}

export function clampRepeatPause(ms: number): number {
  if (!Number.isFinite(ms)) return DEFAULT_SETTINGS.repeatPauseMs;
  const stepped = Math.round(ms / REPEAT_PAUSE_STEP_MS) * REPEAT_PAUSE_STEP_MS;
  return Math.min(
    REPEAT_PAUSE_MAX_MS,
    Math.max(REPEAT_PAUSE_MIN_MS, stepped),
  );
}

export function clampRepeats(value: number): 1 | 2 | 3 {
  if (value >= 3) return 3;
  if (value <= 1) return 1;
  return 2;
}

export { resolveEdgeDictationVoiceId };

export { splitDictationSentences } from "./dictationYearBands";

/**
 * Remplace la ponctuation par son nom oral (dictée scolaire).
 * Les apostrophes et traits d’union dans les mots restent inchangés.
 */
export function expandPunctuationForSpeech(text: string): string {
  let s = text;
  s = s.replace(/…/g, " points de suspension ");
  s = s.replace(/\.{3,}/g, " points de suspension ");
  s = s.replace(/«/g, " ouvrez les guillemets ");
  s = s.replace(/»/g, " fermez les guillemets ");
  s = s.replace(/["“”]/g, " guillemet ");
  s = s.replace(/;/g, " point-virgule ");
  s = s.replace(/:/g, " deux-points ");
  s = s.replace(/\?/g, " point d'interrogation ");
  s = s.replace(/!/g, " point d'exclamation ");
  s = s.replace(/,/g, " virgule ");
  s = s.replace(/\(/g, " ouvrez la parenthèse ");
  s = s.replace(/\)/g, " fermez la parenthèse ");
  s = s.replace(/\s[—–]\s/g, " tiret ");
  s = s.replace(/[—–]/g, " tiret ");
  s = s.replace(/\./g, " point ");
  return s.replace(/\s+/g, " ").trim();
}

/**
 * Respellings for Edge neural FR voices (dictation / cloze listen only).
 * Does not change the text shown to the student or grading.
 * Longer matches first (e.g. « Jean Valjean » before « Valjean »).
 */
const SPEECH_PRONUNCIATIONS: readonly { match: RegExp; say: string }[] = [
  { match: /\bJean\s+Valjean\b/gi, say: "Jean Val jean" },
  { match: /\bValjean\b/gi, say: "Val jean" },
  { match: /\bThénardiers\b/gi, say: "Ténar dié" },
  { match: /\bThénardier\b/gi, say: "Ténar dié" },
  { match: /\bThenardiers\b/gi, say: "Ténar dié" },
  { match: /\bThenardier\b/gi, say: "Ténar dié" },
  { match: /\bCosette\b/gi, say: "Cozette" },
  { match: /\bJavert\b/gi, say: "Javère" },
  { match: /\bNautilus\b/gi, say: "Notilus" },
  { match: /\bHorla\b/gi, say: "Orla" },
  { match: /\bWaterloo\b/gi, say: "Ouaterloo" },
  { match: /\bHarfleur\b/gi, say: "Arfleur" },
  { match: /\bQuasimodo\b/gi, say: "Cazi modo" },
  { match: /\bEsmeralda\b/gi, say: "Èsméralda" },
  { match: /\bValois\b/gi, say: "Valoa" },
];

/** Apply known proper-noun pronunciations for TTS. */
export function applySpeechPronunciations(text: string): string {
  let s = text;
  for (const { match, say } of SPEECH_PRONUNCIATIONS) {
    s = s.replace(match, say);
  }
  return s;
}

export function speechRateLabel(rate: number): string {
  if (rate <= 0.7) return "Très lent";
  if (rate <= 0.85) return "Lent";
  if (rate <= 0.95) return "Normal";
  if (rate >= 1.1) return "1,1×";
  return "Un peu plus vite";
}
