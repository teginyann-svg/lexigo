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

export type FuseeLevelConfig = {
  id: number;
  title: string;
  subtitle: string;
  minTable: number;
  maxTable: number;
  targetAltitude: number;
};

export type FuseeGameState = {
  levelId: number;
  targetAltitude: number;
  minTable: number;
  maxTable: number;
  altitude: number;
  fuel: number;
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
export const FUSEE_FAST_BONUS_MS = 3000;
export const FUSEE_ALTITUDE_GAIN = 50;
export const FUSEE_SCORE_GAIN = 10;
export const FUSEE_FAST_BONUS = 5;
export const FUSEE_FUEL_PENALTY = 10;
export const FUSEE_INITIAL_FUEL = 100;
export const FUSEE_ERROR_WEIGHT = 3;
