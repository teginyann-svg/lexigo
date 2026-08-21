import type { FuseeDecorTheme, FuseeLevelConfig } from "./fuseeTypes";

function formatTablesSubtitle(tables: readonly number[]): string {
  return tables.map((t) => `table de ${t}`).join(", ");
}

/** Tables par difficulté (3 missions Space Quest). */
export const FUSEE_TABLE_TIERS = {
  easy: {
    tables: [1, 2, 5, 10] as const,
    label: "Tables de 1, 2, 5 et 10",
  },
  medium: {
    tables: [3, 4, 6, 11] as const,
    label: "Tables de 3, 4, 6 et 11",
  },
  hard: {
    tables: [7, 8, 9, 12] as const,
    label: "Tables de 7, 8, 9 et 12",
  },
} as const;

export const FUSEE_LEVELS: readonly FuseeLevelConfig[] = [
  {
    id: 1,
    difficulty: "easy",
    title: "Tables faciles",
    subtitle: FUSEE_TABLE_TIERS.easy.label,
    tables: FUSEE_TABLE_TIERS.easy.tables,
    targetDistance: 800,
    decorTheme: "terrestrial",
    destinationLabel: "Lune",
    destinationPlanet: "lune",
  },
  {
    id: 2,
    difficulty: "medium",
    title: "Tables moyennes",
    subtitle: FUSEE_TABLE_TIERS.medium.label,
    tables: FUSEE_TABLE_TIERS.medium.tables,
    targetDistance: 1000,
    decorTheme: "orbit",
    destinationLabel: "Mars",
    destinationPlanet: "mars",
  },
  {
    id: 3,
    difficulty: "hard",
    title: "Tables difficiles",
    subtitle: FUSEE_TABLE_TIERS.hard.label,
    tables: FUSEE_TABLE_TIERS.hard.tables,
    targetDistance: 1200,
    decorTheme: "deep",
    destinationLabel: "Saturne",
    destinationPlanet: "saturne",
  },
] as const;

export function getFuseeLevel(levelId: number): FuseeLevelConfig | undefined {
  return FUSEE_LEVELS.find((l) => l.id === levelId);
}

export function isValidFuseeLevelId(levelId: number): boolean {
  return FUSEE_LEVELS.some((l) => l.id === levelId);
}

export function decorClassForTheme(theme: FuseeDecorTheme): string {
  return `lexigo-fusee-voyage--${theme}`;
}

export { formatTablesSubtitle };
