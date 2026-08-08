import type { ConjugationModeId, PracticeQuestion } from "./conjugation";

export type ClozeFrame = {
  /** Text before the blank; may include `{pronoun}`. */
  before: string;
  /** Text after the blank. */
  after: string;
};

function fold(value: string): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

/** Stable person bucket for template lookup. */
export function clozePersonKey(pronoun: string): "je" | "tu" | "il" | "nous" | "vous" | "ils" | "other" {
  const p = fold(pronoun);
  if (!p) return "other";
  if (p === "je" || p === "j'" || p.startsWith("j'")) return "je";
  if (p === "tu") return "tu";
  if (p === "nous") return "nous";
  if (p === "vous") return "vous";
  if (p === "ils" || p === "elles") return "ils";
  if (p === "il" || p === "elle" || p === "on" || p.includes("/")) return "il";
  return "other";
}

const INDICATIVE_FRAMES: Record<string, ClozeFrame[]> = {
  je: [
    { before: "Ce matin, {pronoun} ", after: " avant de partir." },
    { before: "Aujourd’hui, {pronoun} ", after: " avec mes amis." },
    { before: "Parfois, {pronoun} ", after: " sans y penser." },
    { before: "Hier, {pronoun} ", after: " très tôt." },
  ],
  tu: [
    { before: "Quand tu peux, {pronoun} ", after: " un peu plus fort." },
    { before: "Ce soir, {pronoun} ", after: " tes devoirs." },
    { before: "Souvent, {pronoun} ", after: " trop vite." },
    { before: "Hier, {pronoun} ", after: " une bonne idée." },
  ],
  il: [
    { before: "D’habitude, {pronoun} ", after: " à l’heure." },
    { before: "Ce matin, {pronoun} ", after: " au marché." },
    { before: "Parfois, {pronoun} ", after: " en silence." },
    { before: "Hier, {pronoun} ", after: " une surprise." },
  ],
  nous: [
    { before: "Ensemble, {pronoun} ", after: " un projet." },
    { before: "Ce week-end, {pronoun} ", after: " au parc." },
    { before: "Souvent, {pronoun} ", after: " le même chemin." },
    { before: "Hier, {pronoun} ", after: " toute la journée." },
  ],
  vous: [
    { before: "En classe, {pronoun} ", after: " avec attention." },
    { before: "Ce soir, {pronoun} ", after: " une histoire." },
    { before: "Parfois, {pronoun} ", after: " trop vite." },
    { before: "Hier, {pronoun} ", after: " un bel effort." },
  ],
  ils: [
    { before: "Ensemble, {pronoun} ", after: " une chanson." },
    { before: "Ce matin, {pronoun} ", after: " dans la cour." },
    { before: "Souvent, {pronoun} ", after: " trop tard." },
    { before: "Hier, {pronoun} ", after: " une belle surprise." },
  ],
  other: [
    { before: "Dans cette phrase, on ", after: "." },
    { before: "Complète : on ", after: "." },
  ],
};

const CONDITIONAL_FRAMES: Record<string, ClozeFrame[]> = {
  je: [
    { before: "Si c’était possible, {pronoun} ", after: " tout de suite." },
    { before: "Volontiers, {pronoun} ", after: " avec toi." },
  ],
  tu: [
    { before: "À ta place, {pronoun} ", after: " plus doucement." },
    { before: "Si tu pouvais, {pronoun} ", after: " un peu d’aide." },
  ],
  il: [
    { before: "En théorie, {pronoun} ", after: " plus tôt." },
    { before: "Si possible, {pronoun} ", after: " demain." },
  ],
  nous: [
    { before: "Si on pouvait, {pronoun} ", after: " plus longtemps." },
    { before: "Idéalement, {pronoun} ", after: " ensemble." },
  ],
  vous: [
    { before: "Si vous voulez, {pronoun} ", after: " un exemple." },
    { before: "À votre place, {pronoun} ", after: " autrement." },
  ],
  ils: [
    { before: "Si possible, {pronoun} ", after: " plus tôt." },
    { before: "En rêve, {pronoun} ", after: " toute la journée." },
  ],
  other: [{ before: "Si possible, on ", after: "." }],
};

const SUBJUNCTIVE_FRAMES: Record<string, ClozeFrame[]> = {
  je: [
    { before: "Il faut que {pronoun} ", after: " mieux." },
    { before: "Je souhaite que {pronoun} ", after: " bientôt." },
  ],
  tu: [
    { before: "Il faut que {pronoun} ", after: " tes devoirs." },
    { before: "Je veux que {pronoun} ", after: " plus calmement." },
  ],
  il: [
    { before: "Il faut que {pronoun} ", after: " à l’heure." },
    { before: "Je préfère que {pronoun} ", after: " demain." },
  ],
  nous: [
    { before: "Il faut que {pronoun} ", after: " attention." },
    { before: "Je souhaite que {pronoun} ", after: " ensemble." },
  ],
  vous: [
    { before: "Il faut que {pronoun} ", after: " l’exercice." },
    { before: "Je veux que {pronoun} ", after: " plus fort." },
  ],
  ils: [
    { before: "Il faut que {pronoun} ", after: " plus tôt." },
    { before: "Je souhaite que {pronoun} ", after: " ensemble." },
  ],
  other: [{ before: "Il faut que l’on ", after: "." }],
};

const IMPERATIVE_FRAMES: Record<string, ClozeFrame[]> = {
  tu: [
    { before: "Allez, ", after: " plus fort !" },
    { before: "S’il te plaît, ", after: " doucement." },
    { before: "", after: " maintenant !" },
  ],
  nous: [
    { before: "Allez, ", after: " ensemble !" },
    { before: "Allons-y : ", after: " tout de suite." },
  ],
  vous: [
    { before: "S’il vous plaît, ", after: " plus lentement." },
    { before: "Attention : ", after: " bien la consigne." },
  ],
  je: [{ before: "Conseil : ", after: " avec soin." }],
  il: [{ before: "Conseil : ", after: " avec soin." }],
  ils: [{ before: "Conseil : ", after: " avec soin." }],
  other: [{ before: "", after: " !" }],
};

function framesForMode(mode: ConjugationModeId | string): Record<string, ClozeFrame[]> {
  switch (mode) {
    case "conditional":
      return CONDITIONAL_FRAMES;
    case "subjunctive":
      return SUBJUNCTIVE_FRAMES;
    case "imperative":
      return IMPERATIVE_FRAMES;
    default:
      return INDICATIVE_FRAMES;
  }
}

function pickFrame(frames: ClozeFrame[], seed: string): ClozeFrame {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return frames[h % frames.length]!;
}

/**
 * Build a kid-friendly cloze sentence around a conjugated form.
 * The blank replaces the verb form; the subject pronoun stays in the sentence when relevant.
 */
export function buildClozeSentence(question: Omit<PracticeQuestion, "sentenceBefore" | "sentenceAfter">): {
  sentenceBefore: string;
  sentenceAfter: string;
} {
  const person = clozePersonKey(question.pronoun);
  const table = framesForMode(question.mode);
  const frames = table[person] ?? table.other ?? INDICATIVE_FRAMES.other!;
  const frame = pickFrame(frames, `${question.id}|${question.infinitive}|${question.tense}|${question.pronoun}`);

  const pronoun = question.pronoun.trim();
  const before = frame.before.includes("{pronoun}")
    ? frame.before.replaceAll("{pronoun}", pronoun || "on")
    : frame.before;

  // Hint the infinitive after the blank so the pupil knows which verb to conjugate.
  const after = `${frame.after} (${question.infinitive})`;

  return { sentenceBefore: before, sentenceAfter: after };
}
