import type { FuseeLevelConfig } from "./fuseeTypes";

export const FUSEE_LEVELS: readonly FuseeLevelConfig[] = [
  {
    id: 1,
    title: "Décollage",
    subtitle: "Tables de 1 à 3",
    minTable: 1,
    maxTable: 3,
    targetAltitude: 500,
  },
  {
    id: 2,
    title: "Atmosphère",
    subtitle: "Tables de 4 à 6",
    minTable: 4,
    maxTable: 6,
    targetAltitude: 800,
  },
  {
    id: 3,
    title: "Orbite",
    subtitle: "Tables de 7 à 9",
    minTable: 7,
    maxTable: 9,
    targetAltitude: 1200,
  },
  {
    id: 4,
    title: "Espace profond",
    subtitle: "Tables de 10 à 12",
    minTable: 10,
    maxTable: 12,
    targetAltitude: 1600,
  },
  {
    id: 5,
    title: "Mission Mars",
    subtitle: "Toutes les tables",
    minTable: 1,
    maxTable: 12,
    targetAltitude: 2000,
  },
] as const;

export function getFuseeLevel(levelId: number): FuseeLevelConfig | undefined {
  return FUSEE_LEVELS.find((l) => l.id === levelId);
}
