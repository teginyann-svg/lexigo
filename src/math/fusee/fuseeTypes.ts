export type FuseeGamePhase = "playing" | "feedback" | "won" | "lost";

export type FuseeQuestion = {
  a: number;
  b: number;
  answer: number;
};

export type FuseeErrorEntry = {
  a: number;
  b: number;
  count: number;
};

export type FuseeDecorTheme = "terrestrial" | "orbit" | "deep";

/** Planète affichée en fin de parcours (sprite Figma `planets.png`). */
export type FuseeDestinationPlanet = "lune" | "mars" | "saturne";

export type FuseeDifficulty = "easy" | "medium" | "hard";

export type FuseeLevelConfig = {
  id: number;
  difficulty: FuseeDifficulty;
  title: string;
  subtitle: string;
  /** Tables de multiplication tirées au sort pour cette mission. */
  tables: readonly number[];
  /** Distance horizontale à parcourir pour atteindre la planète. */
  targetDistance: number;
  decorTheme: FuseeDecorTheme;
  destinationLabel: string;
  destinationPlanet: FuseeDestinationPlanet;
};

export type FuseeGameState = {
  levelId: number;
  targetDistance: number;
  tables: readonly number[];
  distance: number;
  altitude: number;
  energy: number;
  score: number;
  phase: FuseeGamePhase;
  question: FuseeQuestion;
  choices: number[];
  errors: FuseeErrorEntry[];
  lastFeedback: { correct: boolean; chosen: number; correctAnswer: number } | null;
  feedbackPulse: number;
};

export type FuseeProgressPayload = {
  levelsCompleted: number[];
  bestScores: Record<string, number>;
  lastLevel: number | null;
  weakFacts: FuseeErrorEntry[];
};

export const FUSEE_GAME_ID = "fusee-multiplication";

export const FUSEE_MAX_LEVEL_ID = 3;

/** Affichage altitude (échelle HUD). */
export const FUSEE_MAX_ALTITUDE_DISPLAY = 400;

/** Altitude de croisière (quasi constante tant qu'il n'y a pas d'erreur). */
export const FUSEE_CRUISE_ALTITUDE = 280;

/** Sous ce seuil : champ d'astéroïdes → dégâts. */
export const FUSEE_ASTEROID_ALTITUDE = 80;

/** @deprecated Alias départ = croisière */
export const FUSEE_START_ALTITUDE = FUSEE_CRUISE_ALTITUDE;

export const FUSEE_DISTANCE_GAIN = 55;
/** Un palier d'altitude (montée après bonne réponse / descente après erreur). */
export const FUSEE_ALTITUDE_STEP = 35;

/** Perte d'altitude après une mauvaise réponse (descente vers les astéroïdes). */
export const FUSEE_ALTITUDE_LOSS = FUSEE_ALTITUDE_STEP;

/** Gain d'altitude après une bonne réponse (remonte d'un palier). */
export const FUSEE_ALTITUDE_GAIN = FUSEE_ALTITUDE_STEP;
export const FUSEE_ALTITUDE_DAMAGE = 10;

export const FUSEE_FAST_BONUS_MS = 3000;
export const FUSEE_SCORE_GAIN = 10;
export const FUSEE_FAST_BONUS = 5;

export const FUSEE_ENERGY_INITIAL = 100;
export const FUSEE_ENERGY_WRONG = 12;

export const FUSEE_ERROR_WEIGHT = 3;
