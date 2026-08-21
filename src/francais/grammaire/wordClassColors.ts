/**
 * Couleurs pastel par classe grammaticale (thème Lexigo).
 * Fond de pastilles QCM / chips d’exercices.
 */

export type WordClassId =
  | "nom"
  | "determinant"
  | "verbe"
  | "pronom"
  | "adjectif"
  | "adverbe"
  | "conj-coord"
  | "conj-subord"
  | "preposition"
  | "interjection";

export type WordClassColor = {
  id: WordClassId;
  label: string;
  /** Fond pastel. */
  bg: string;
  /** Bordure légère assortie. */
  border: string;
};

/** 10 pastels distincts, calés sur le thème (#6161FF, surfaces claires). */
export const WORD_CLASS_COLORS: readonly WordClassColor[] = [
  { id: "nom", label: "Nom", bg: "#D6E4FF", border: "#9EB7F0" },
  { id: "determinant", label: "Déterminant", bg: "#FFE0EC", border: "#F0A8C4" },
  { id: "verbe", label: "Verbe", bg: "#FFD6D6", border: "#E8A0A0" },
  { id: "pronom", label: "Pronom", bg: "#D4F1FF", border: "#8FC8E8" },
  { id: "adjectif", label: "Adjectif", bg: "#D4F5E0", border: "#8FCFAB" },
  { id: "adverbe", label: "Adverbe", bg: "#ECD9F7", border: "#C4A0DC" },
  { id: "conj-coord", label: "Conjonction de coordination", bg: "#FFE4C8", border: "#E8B888" },
  { id: "conj-subord", label: "Conjonction de subordination", bg: "#E8D9C8", border: "#C4A888" },
  { id: "preposition", label: "Préposition", bg: "#E4D9FF", border: "#B8A8E0" },
  { id: "interjection", label: "Interjection", bg: "#E8E9EF", border: "#C3C6D4" },
] as const;

const BY_ID = Object.fromEntries(WORD_CLASS_COLORS.map((c) => [c.id, c])) as Record<
  WordClassId,
  WordClassColor
>;

export function wordClassColor(id: WordClassId): WordClassColor {
  return BY_ID[id];
}

function normalizeLabel(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

const LABEL_TO_CLASS: Record<string, WordClassId> = {
  nom: "nom",
  determinant: "determinant",
  verbe: "verbe",
  pronom: "pronom",
  adjectif: "adjectif",
  adverbe: "adverbe",
  "conjonction de coordination": "conj-coord",
  "conjonction de subordination": "conj-subord",
  preposition: "preposition",
  interjection: "interjection",
};

/** Résout une classe depuis un libellé / id de choix QCM (null si hors classes). */
export function resolveWordClassFromChoice(choice: {
  id: string;
  label: string;
}): WordClassId | null {
  const fromLabel = LABEL_TO_CLASS[normalizeLabel(choice.label)];
  if (fromLabel) return fromLabel;

  switch (choice.id) {
    case "nom":
      return "nom";
    case "det":
      return "determinant";
    case "verbe":
      return "verbe";
    case "pronom":
      return "pronom";
    case "adj":
      return "adjectif";
    case "adv":
      return "adverbe";
    case "prep":
      return "preposition";
    case "coord":
      return normalizeLabel(choice.label).includes("conjonction") ? "conj-coord" : null;
    case "subord":
      return normalizeLabel(choice.label).includes("conjonction") ? "conj-subord" : null;
    case "inter":
      return normalizeLabel(choice.label) === "interjection" ? "interjection" : null;
    default:
      return null;
  }
}

export function wordClassCssModifier(id: WordClassId): string {
  return `lexigo-word-class--${id}`;
}
