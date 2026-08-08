/** Free browser TTS helpers for Dictées (Web Speech API). */

const STORAGE_KEY = "lexigo.dictation.speech.v2";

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
  /** `SpeechSynthesisVoice.name` or empty = auto best FR. */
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
  rate: 0.85,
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
    return {
      voiceName: typeof parsed.voiceName === "string" ? parsed.voiceName : "",
      rate: clampRate(Number(parsed.rate) || DEFAULT_SETTINGS.rate),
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

/** Prefer neural / known FR system voices when present. */
const PREFERRED_VOICE_NAME_RE =
  /am[eé]lie|thomas|Audrey|Marie|google fran[cç]ais|france|français|french|hortense|denise|henri|flo|remi|rémi|claude/i;

export function listFrenchVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !window.speechSynthesis) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => /fr([-_]|$)/i.test(v.lang) || /french|fran[cç]ais/i.test(v.name))
    .sort((a, b) => {
      const ap = PREFERRED_VOICE_NAME_RE.test(a.name) ? 0 : 1;
      const bp = PREFERRED_VOICE_NAME_RE.test(b.name) ? 0 : 1;
      if (ap !== bp) return ap - bp;
      return a.name.localeCompare(b.name, "fr");
    });
}

export function pickFrenchVoice(
  voices: SpeechSynthesisVoice[],
  voiceName: string,
): SpeechSynthesisVoice | null {
  if (voiceName) {
    const exact = voices.find((v) => v.name === voiceName);
    if (exact) return exact;
  }
  return (
    voices.find((v) => PREFERRED_VOICE_NAME_RE.test(v.name)) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("fr-fr")) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("fr-ch")) ??
    voices[0] ??
    null
  );
}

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

export function speechRateLabel(rate: number): string {
  if (rate <= 0.7) return "Très lent";
  if (rate <= 0.85) return "Lent";
  if (rate <= 0.95) return "Normal";
  return "Un peu plus vite";
}
