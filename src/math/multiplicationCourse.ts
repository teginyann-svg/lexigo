import { FABRIQUE_MAX_TABLE, FABRIQUE_MIN_TABLE } from "./fabrique/fabriqueTypes";
import { FUSEE_LEVELS } from "./fusee/fuseeLevels";

export type MultiplicationCourseConfig = {
  annee: string;
  classeLabel: string;
  title: string;
  description: string;
  /** Tables proposées dans Calculy (Fabrique). */
  fabriqueTables: readonly number[];
  /** Niveaux Space Quest disponibles. */
  fuseeLevelIds: readonly number[];
};

const ALL_FABRIQUE_TABLES = Array.from(
  { length: FABRIQUE_MAX_TABLE - FABRIQUE_MIN_TABLE + 1 },
  (_, i) => FABRIQUE_MIN_TABLE + i,
);

const ALL_FUSEE_LEVEL_IDS = FUSEE_LEVELS.map((l) => l.id);

/** Parcours défini par année Harmos ; les autres années utilisent le catalogue complet. */
const COURSES_BY_ANNEE: Readonly<Record<string, MultiplicationCourseConfig>> = {
  "6": {
    annee: "6",
    classeLabel: "6ème",
    title: "Tables de multiplication",
    description:
      "Découvre les tables de 2 à 9 avec Calculy, puis entraîne-toi avec Space Quest.",
    fabriqueTables: [2, 3, 4, 5, 6, 7, 8, 9],
    fuseeLevelIds: [1, 2, 3],
  },
  "7": {
    annee: "7",
    classeLabel: "7ème",
    title: "Tables de multiplication",
    description:
      "Maîtrise les tables de 1 à 10 : tables 2 à 10 avec Calculy, révision complète avec Space Quest.",
    fabriqueTables: [2, 3, 4, 5, 6, 7, 8, 9, 10],
    fuseeLevelIds: [1, 2, 3],
  },
  "8": {
    annee: "8",
    classeLabel: "8ème",
    title: "Tables de multiplication",
    description:
      "Maîtrise les tables de 2 à 12 avec Calculy et Space Quest.",
    fabriqueTables: ALL_FABRIQUE_TABLES,
    fuseeLevelIds: [1, 2, 3],
  },
};

function defaultCourse(annee: string): MultiplicationCourseConfig {
  return {
    annee,
    classeLabel: `${annee}ème`,
    title: "Tables de multiplication",
    description:
      "Maîtrise les tables avec Calculy et révise en jouant avec Space Quest.",
    fabriqueTables: ALL_FABRIQUE_TABLES,
    fuseeLevelIds: ALL_FUSEE_LEVEL_IDS,
  };
}

export function getMultiplicationCourse(annee: string): MultiplicationCourseConfig {
  const key = annee.trim();
  return COURSES_BY_ANNEE[key] ?? defaultCourse(key);
}

export function isFabriqueTableInCourse(annee: string, table: number): boolean {
  return getMultiplicationCourse(annee).fabriqueTables.includes(table);
}

export function isFuseeLevelInCourse(annee: string, levelId: number): boolean {
  return getMultiplicationCourse(annee).fuseeLevelIds.includes(levelId);
}
