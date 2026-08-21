/**
 * Exercice Grammaire — étiqueter les classes (ou types de groupes) dans un paragraphe.
 */

import { WORD_CLASS_COLORS, type WordClassId } from "./wordClassColors";

export type TagLabelColor = {
  id: string;
  label: string;
  bg: string;
  border: string;
};

export type WordClassTagSegment = {
  id: string;
  text: string;
  /** `null` = texte courant (non cliquable). */
  correctClass: string | null;
};

export type WordClassTagScreen = {
  id: string;
  prompt: string;
  segments: readonly WordClassTagSegment[];
};

export type WordClassTagQuiz = {
  id: string;
  lessonId: string;
  title: string;
  intro: string;
  screens: readonly WordClassTagScreen[];
  /** Si défini : seules ces étiquettes dans la banque (sinon catalogue par défaut). */
  labelIds?: readonly string[];
  /** Catalogue custom (ex. types de groupes) — sinon classes de mots. */
  customLabels?: readonly TagLabelColor[];
};

/** Placement élève : segmentId → labelId */
export type WordClassTagPlacement = Record<string, string>;

export const WORD_CLASS_TAG_LABELS: readonly TagLabelColor[] = WORD_CLASS_COLORS.map((c) => ({
  id: c.id,
  label: c.label,
  bg: c.bg,
  border: c.border,
}));

const VARIABLE_CLASS_IDS: readonly WordClassId[] = [
  "nom",
  "determinant",
  "verbe",
  "pronom",
  "adjectif",
];

const LESSON_VARIABLES = "mots-variables";
const LESSON_INVARIABLES = "mots-invariables";
const LESSON_GROUPES = "groupes-mots";

const GROUP_TAG_LABELS: readonly TagLabelColor[] = [
  { id: "gn", label: "Groupe nominal", bg: "#D6E4FF", border: "#9EB7F0" },
  { id: "gadj", label: "Groupe adjectival", bg: "#D4F5E0", border: "#8FCFAB" },
  { id: "gv", label: "Groupe verbal", bg: "#FFD6D6", border: "#E8A0A0" },
  { id: "gadv", label: "Groupe adverbial", bg: "#ECD9F7", border: "#C4A0DC" },
  {
    id: "gnp",
    label: "Groupe nominal prépositionnel",
    bg: "#E4D9FF",
    border: "#B8A8E0",
  },
  {
    id: "gip",
    label: "Groupe infinitif prépositionnel",
    bg: "#FFE4C8",
    border: "#E8B888",
  },
];

/**
 * Mots variables — exercice 7 : paragraphe, classes variables uniquement.
 * Étiquettes réutilisables.
 */
export const VARIABLES_PARAGRAPHE_TAG: WordClassTagQuiz = {
  id: "variables-paragraphe",
  lessonId: LESSON_VARIABLES,
  title: "Exercice 7 : les mots variables",
  intro:
    "Lis le paragraphe. Étiquette chaque mot entouré avec sa classe variable. Tu peux réutiliser la même étiquette plusieurs fois.",
  labelIds: VARIABLE_CLASS_IDS,
  screens: [
    {
      id: "para-var",
      prompt:
        "Place chaque étiquette sur le mot entouré. Une même classe peut servir plusieurs fois.",
      segments: [
        { id: "v-lea", text: "Léa", correctClass: "nom" },
        { id: "vp1", text: " ", correctClass: null },
        { id: "v-lit", text: "lit", correctClass: "verbe" },
        { id: "vp2", text: " ", correctClass: null },
        { id: "v-un", text: "un", correctClass: "determinant" },
        { id: "vp3", text: " livre ", correctClass: null },
        { id: "v-amusant", text: "amusant", correctClass: "adjectif" },
        { id: "vp4", text: ". ", correctClass: null },
        { id: "v-elle", text: "Elle", correctClass: "pronom" },
        { id: "vp5", text: " ", correctClass: null },
        { id: "v-range", text: "range", correctClass: "verbe" },
        { id: "vp6", text: " ", correctClass: null },
        { id: "v-ses", text: "ses", correctClass: "determinant" },
        { id: "vp7", text: " cahiers ", correctClass: null },
        { id: "v-neufs", text: "neufs", correctClass: "adjectif" },
        { id: "vp8", text: ". ", correctClass: null },
        { id: "v-noah", text: "Noah", correctClass: "nom" },
        { id: "vp9", text: " ", correctClass: null },
        { id: "v-gagne", text: "gagne", correctClass: "verbe" },
        { id: "vp10", text: " ", correctClass: null },
        { id: "v-la", text: "la", correctClass: "determinant" },
        { id: "vp11", text: " ", correctClass: null },
        { id: "v-course", text: "course", correctClass: "nom" },
        { id: "vp12", text: ". ", correctClass: null },
        { id: "v-ces", text: "Ces", correctClass: "determinant" },
        { id: "vp13", text: " ", correctClass: null },
        { id: "v-eleves", text: "élèves", correctClass: "nom" },
        { id: "vp14", text: " ", correctClass: null },
        { id: "v-ecoutent", text: "écoutent", correctClass: "verbe" },
        { id: "vp15", text: ". ", correctClass: null },
        { id: "v-maya", text: "Maya", correctClass: "nom" },
        { id: "vp16", text: " ", correctClass: null },
        { id: "v-ouvre", text: "ouvre", correctClass: "verbe" },
        { id: "vp17", text: " ", correctClass: null },
        { id: "v-la2", text: "la", correctClass: "determinant" },
        { id: "vp18", text: " ", correctClass: null },
        { id: "v-fenetre", text: "fenêtre", correctClass: "nom" },
        { id: "vp19", text: ". ", correctClass: null },
        { id: "v-ils", text: "Ils", correctClass: "pronom" },
        { id: "vp20", text: " ", correctClass: null },
        { id: "v-lisent", text: "lisent", correctClass: "verbe" },
        { id: "vp21", text: " ", correctClass: null },
        { id: "v-un2", text: "un", correctClass: "determinant" },
        { id: "vp22", text: " ", correctClass: null },
        { id: "v-roman", text: "roman", correctClass: "nom" },
        { id: "vp23", text: ". ", correctClass: null },
        { id: "v-tim", text: "Tim", correctClass: "nom" },
        { id: "vp24", text: " ", correctClass: null },
        { id: "v-prend", text: "prend", correctClass: "verbe" },
        { id: "vp25", text: " ", correctClass: null },
        { id: "v-son", text: "son", correctClass: "determinant" },
        { id: "vp26", text: " ", correctClass: null },
        { id: "v-cartable", text: "cartable", correctClass: "nom" },
        { id: "vp27", text: ". ", correctClass: null },
        { id: "v-cette", text: "Cette", correctClass: "determinant" },
        { id: "vp28", text: " ", correctClass: null },
        { id: "v-jeune", text: "jeune", correctClass: "adjectif" },
        { id: "vp29", text: " ", correctClass: null },
        { id: "v-athlete", text: "athlète", correctClass: "nom" },
        { id: "vp30", text: " ", correctClass: null },
        { id: "v-court", text: "court", correctClass: "verbe" },
        { id: "vp31", text: ".", correctClass: null },
      ],
    },
  ],
};

/**
 * Mots invariables — exercice 7 : toutes les classes (variables + invariables).
 * À la fin des exercices de la leçon. Étiquettes réutilisables.
 */
export const CLASSES_PARAGRAPHE_TAG: WordClassTagQuiz = {
  id: "classes-paragraphe",
  lessonId: LESSON_INVARIABLES,
  title: "Exercice 7 : les classes de mots",
  intro:
    "Lis le paragraphe. Les mots entourés attendent une étiquette : glisse ou clique la bonne classe. Tu peux réutiliser la même étiquette plusieurs fois.",
  screens: [
    {
      id: "para-1",
      prompt:
        "Place chaque étiquette sur le mot entouré. Une même classe peut servir plusieurs fois.",
      segments: [
        { id: "w-oh", text: "Oh", correctClass: "interjection" },
        { id: "p1", text: " ! ", correctClass: null },
        { id: "w-lea", text: "Léa", correctClass: "nom" },
        { id: "p2", text: " ", correctClass: null },
        { id: "w-lit", text: "lit", correctClass: "verbe" },
        { id: "p3", text: " ", correctClass: null },
        { id: "w-un", text: "un", correctClass: "determinant" },
        { id: "p4", text: " livre ", correctClass: null },
        { id: "w-amusant", text: "amusant", correctClass: "adjectif" },
        { id: "p5", text: ". ", correctClass: null },
        { id: "w-elle", text: "Elle", correctClass: "pronom" },
        { id: "p6", text: " court ", correctClass: null },
        { id: "w-vite", text: "vite", correctClass: "adverbe" },
        { id: "p7", text: " ", correctClass: null },
        { id: "w-vers", text: "vers", correctClass: "preposition" },
        { id: "p8", text: " le parc. Les enfants jouent ", correctClass: null },
        { id: "w-et", text: "et", correctClass: "conj-coord" },
        { id: "p9", text: " chantent. Noah sourit ", correctClass: null },
        { id: "w-parce", text: "parce que", correctClass: "conj-subord" },
        { id: "p10", text: " le soleil brille. ", correctClass: null },
        { id: "w-ah", text: "Ah", correctClass: "interjection" },
        { id: "p11", text: " ! ", correctClass: null },
        { id: "w-maya", text: "Maya", correctClass: "nom" },
        { id: "p12", text: " ", correctClass: null },
        { id: "w-range", text: "range", correctClass: "verbe" },
        { id: "p13", text: " ", correctClass: null },
        { id: "w-ses", text: "ses", correctClass: "determinant" },
        { id: "p14", text: " cahiers ", correctClass: null },
        { id: "w-neufs", text: "neufs", correctClass: "adjectif" },
        { id: "p15", text: ". ", correctClass: null },
        { id: "w-ils", text: "Ils", correctClass: "pronom" },
        { id: "p16", text: " marchent ", correctClass: null },
        { id: "w-lentement", text: "lentement", correctClass: "adverbe" },
        { id: "p17", text: " ", correctClass: null },
        { id: "w-dans", text: "dans", correctClass: "preposition" },
        { id: "p18", text: " la cour, ", correctClass: null },
        { id: "w-mais", text: "mais", correctClass: "conj-coord" },
        { id: "p19", text: " il pleut. Tim écoute ", correctClass: null },
        { id: "w-quand", text: "quand", correctClass: "conj-subord" },
        { id: "p20", text: " la cloche sonne.", correctClass: null },
      ],
    },
  ],
};

/**
 * Groupes de mots — exercice 7 : texte qui mélange tous les types de groupes.
 * Étiquettes réutilisables.
 */
export const GROUPES_PARAGRAPHE_TAG: WordClassTagQuiz = {
  id: "groupes-paragraphe",
  lessonId: LESSON_GROUPES,
  title: "Exercice 7 : tous les groupes",
  intro:
    "Lis le texte. Étiquette chaque groupe entouré avec son type. Tu peux réutiliser la même étiquette plusieurs fois.",
  customLabels: GROUP_TAG_LABELS,
  labelIds: GROUP_TAG_LABELS.map((l) => l.id),
  screens: [
    {
      id: "para-groupes",
      prompt:
        "Place chaque étiquette sur le groupe entouré. Un même type peut servir plusieurs fois.",
      segments: [
        { id: "g-plain1", text: "Léa lit ", correctClass: null },
        { id: "g-gn1", text: "un roman amusant", correctClass: "gn" },
        { id: "g-plain2", text: " ", correctClass: null },
        { id: "g-gnp1", text: "près de la fenêtre", correctClass: "gnp" },
        { id: "g-plain3", text: ". ", correctClass: null },
        { id: "g-gadv1", text: "Fort heureusement", correctClass: "gadv" },
        { id: "g-plain4", text: ", Noah ", correctClass: null },
        { id: "g-gv1", text: "a rangé sa chambre", correctClass: "gv" },
        { id: "g-plain5", text: ". Maya, ", correctClass: null },
        { id: "g-gadj1", text: "très fière de son résultat", correctClass: "gadj" },
        { id: "g-plain6", text: ", a demandé ", correctClass: null },
        { id: "g-gip1", text: "de venir", correctClass: "gip" },
        { id: "g-plain7", text: ". ", correctClass: null },
        { id: "g-gnp2", text: "Par un matin frais", correctClass: "gnp" },
        { id: "g-plain8", text: ", Tim ", correctClass: null },
        { id: "g-gv2", text: "ouvre la porte", correctClass: "gv" },
        { id: "g-plain9", text: " et lit ", correctClass: null },
        { id: "g-gn2", text: "le livre de Lina", correctClass: "gn" },
        { id: "g-plain10", text: ".", correctClass: null },
      ],
    },
  ],
};

const WORD_CLASS_TAG_QUIZZES: readonly WordClassTagQuiz[] = [
  VARIABLES_PARAGRAPHE_TAG,
  CLASSES_PARAGRAPHE_TAG,
  GROUPES_PARAGRAPHE_TAG,
];

export function listWordClassTagQuizzes(lessonId: string): readonly WordClassTagQuiz[] {
  return WORD_CLASS_TAG_QUIZZES.filter(
    (q) => q.lessonId === lessonId && q.screens.length > 0,
  );
}

export function getWordClassTagQuiz(
  lessonId: string,
  exerciceParam?: string | null,
): WordClassTagQuiz | undefined {
  if (!exerciceParam) return undefined;
  return listWordClassTagQuizzes(lessonId).find((q) => q.id === exerciceParam);
}

export function labelsForWordClassTagQuiz(
  quiz: WordClassTagQuiz,
): readonly TagLabelColor[] {
  const catalog = quiz.customLabels ?? WORD_CLASS_TAG_LABELS;
  if (!quiz.labelIds || quiz.labelIds.length === 0) return catalog;
  const allowed = new Set(quiz.labelIds);
  return catalog.filter((l) => allowed.has(l.id));
}

export function tagLabelColor(
  quiz: WordClassTagQuiz,
  id: string,
): TagLabelColor {
  const found = labelsForWordClassTagQuiz(quiz).find((l) => l.id === id);
  if (found) return found;
  return { id, label: id, bg: "#E8E9EF", border: "#C3C6D4" };
}

export function gradeWordClassTagScreen(
  screen: WordClassTagScreen,
  placement: WordClassTagPlacement,
): boolean {
  for (const seg of screen.segments) {
    if (seg.correctClass == null) continue;
    if (placement[seg.id] !== seg.correctClass) return false;
  }
  return true;
}

export function gradeWordClassTagPlacementScore(
  screens: readonly WordClassTagScreen[],
  answers: Record<string, WordClassTagPlacement>,
): { score: number; total: number; percent: number } {
  let score = 0;
  let total = 0;
  for (const screen of screens) {
    const placement = answers[screen.id] ?? {};
    for (const seg of screen.segments) {
      if (seg.correctClass == null) continue;
      total += 1;
      if (placement[seg.id] === seg.correctClass) score += 1;
    }
  }
  const percent = total === 0 ? 0 : Math.round((score / total) * 100);
  return { score, total, percent };
}
