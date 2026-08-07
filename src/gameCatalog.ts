import type { PlayTrack } from "./tracks";

/**
 * Taxonomie Skolia (plateforme) : chaque jeu appartient à une catégorie pédagogique.
 *
 * Module Lexigo (vocabulaire)
 * | Apprendre  | Swipe        |
 * | Tester     | WordChest    |
 *
 * Maths (hors module Lexigo)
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
