import type { PlayTrack } from "./tracks";

/**
 * Taxonomie Skolia (plateforme) : chaque jeu appartient à une catégorie pédagogique.
 *
 * Module Lexigo (vocabulaire)
 * | Apprendre  | Swipe        |
 * | Tester     | WordChest    |
 *
 * Français (hors Lexigo)
 * | Hub        | Conjugaison          |
 * | Apprendre  | Verbox               |
 * | Réviser    | Verbox Entraînement / Verbox Phrases |
 * | Hub        | Orthographe                          |
 * | Réviser    | Dictées                              |
 *
 * Maths (hors module Lexigo)
 * | Hub        | Géométrie                          |
 * | Apprendre  | Figures géométriques planes (cours)|
 * | Apprendre  | Calculy      |
 * | Réviser    | Space Quest  |
 */

export const GAME_CATEGORY_LABELS = {
  apprendre: "Apprendre",
  reviser: "Réviser",
  tester: "Tester",
} as const;

export type GameCategoryKey = keyof typeof GAME_CATEGORY_LABELS;

export const GAME_CATEGORIES_ORDER: readonly GameCategoryKey[] = [
  "apprendre",
  "reviser",
  "tester",
];

export type VocabPlayModeKey = "defi" | "swipe";

export type VocabGameDef = {
  key: VocabPlayModeKey;
  label: string;
  category: GameCategoryKey;
  pathPrefix: "/defi/" | "/swipe/";
};

export const VOCAB_GAMES: readonly VocabGameDef[] = [
  { key: "swipe", label: "Swipe", category: "apprendre", pathPrefix: "/swipe/" },
  { key: "defi", label: "WordChest", category: "tester", pathPrefix: "/defi/" },
];

export const SPACE_QUEST_GAME = {
  key: "space-quest",
  label: "Space Quest",
  category: "reviser" as const,
  subtitle: "Tables de multiplication",
  path: "/math/fusee",
} as const;

export const FABRIQUE_GAME = {
  key: "fabrique-tables",
  label: "Calculy",
  category: "apprendre" as const,
  subtitle: "Tables de multiplication",
  path: "/math/fabrique",
} as const;

export const MULTIPLICATION_TOPIC = {
  label: "Tables de multiplication",
} as const;

/** Hub Mathématiques — géométrie (cours, puis exercices). Tous niveaux 6ème–11ème. */
export const GEOMETRY_TOPIC = {
  label: "Géométrie",
} as const;

/** Chapitre — figures géométriques planes. */
export const GEOMETRY_FIGURES_PLANES = {
  key: "figures-geometriques-planes",
  label: "Figures géométriques planes",
  category: "apprendre" as const,
  subtitle: "Cours",
} as const;

/** Hub Français — conjugaison (choix Verbox / Entraînement). Tous niveaux 6ème–11ème. */
export const CONJUGATION_TOPIC = {
  label: "Conjugaison",
} as const;

/** Hub Français — grammaire (tous niveaux 6ème–11ème). */
export const GRAMMAIRE_TOPIC = {
  label: "Grammaire",
} as const;

/** Hub Français — vocabulaire (listes Lexigo). */
export const VOCABULAIRE_TOPIC = {
  label: "Vocabulaire",
} as const;

/** Hub Français — L'écrit (lecture / genres ; 1er cours : Les genres de texte). */
export const TEXTES_TOPIC = {
  label: "L'écrit",
} as const;

/** Module Verbox — référence conjugaison française (hors Lexigo vocab). */
export const CONJUGATION_REF = {
  key: "verbox",
  label: "Verbox",
  category: "apprendre" as const,
  subtitle: "Référence",
} as const;

/** Module Verbox Entraînement — exercices de conjugaison. */
export const CONJUGATION_PRACTICE = {
  key: "verbox-entrainement",
  label: "Verbox Entraînement",
  category: "reviser" as const,
  subtitle: "Exercices",
} as const;

/** Module Verbox Phrases — extraits classiques à trous. */
export const CONJUGATION_CLOZE = {
  key: "verbox-phrases",
  label: "Verbox Phrases",
  category: "reviser" as const,
  subtitle: "Textes classiques à trous · temps indiqués",
} as const;

/** Hub Français — orthographe (dictées, …). Tous niveaux 6ème–11ème. */
export const ORTHOGRAPHE_TOPIC = {
  label: "Orthographe",
} as const;

/** Module Dictées — textes classiques à écrire sous dictée. */
export const DICTATION_MODULE = {
  key: "dictees",
  label: "Dictées",
  category: "reviser" as const,
  subtitle: "Textes classiques",
} as const;

export function getGameCategoryLabel(category: GameCategoryKey): string {
  return GAME_CATEGORY_LABELS[category];
}

export function vocabGameByKey(key: VocabPlayModeKey): VocabGameDef | undefined {
  return VOCAB_GAMES.find((g) => g.key === key);
}

export function vocabGamePath(
  listId: string,
  key: VocabPlayModeKey,
  playTrack?: PlayTrack | null,
): string {
  const game = vocabGameByKey(key);
  const base = game
    ? `${game.pathPrefix}${encodeURIComponent(listId)}`
    : `/swipe/${encodeURIComponent(listId)}`;
  if (!playTrack) return base;
  const params = new URLSearchParams({ track: playTrack });
  return `${base}?${params.toString()}`;
}

export type VocabGamesByCategory = {
  category: GameCategoryKey;
  label: string;
  games: VocabGameDef[];
};

export function vocabGamesByCategory(): VocabGamesByCategory[] {
  return GAME_CATEGORIES_ORDER.map((category) => ({
    category,
    label: GAME_CATEGORY_LABELS[category],
    games: VOCAB_GAMES.filter((g) => g.category === category),
  })).filter((section) => section.games.length > 0);
}
