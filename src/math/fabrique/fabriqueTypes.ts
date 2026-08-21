export type FabriqueStep = "observe" | "complete" | "build" | "play";

export type FabriqueTier = 1 | 2 | 3;

export type FabriqueTableProgress = {
  tierCompleted: 0 | 1 | 2 | 3;
};

export type FabriqueProgressPayload = {
  tables: Record<string, FabriqueTableProgress>;
};

export type FabriqueObserveState = {
  revealedCount: number;
};

export type FabriqueCompleteSlot = {
  multiplier: number;
  hidden: boolean;
  userValue: string;
};

export type FabriqueCompleteState = {
  slots: FabriqueCompleteSlot[];
};

export type FabriqueBuildState = {
  shuffled: number[];
  placed: (number | null)[];
  selectedChip: number | null;
};

export type FabriquePlayQuestion = {
  multiplier: number;
  answer: number;
};

export type FabriquePlayState = {
  queue: FabriquePlayQuestion[];
  currentIndex: number;
  showHelp: boolean;
  helpText: string;
  lastCorrect: boolean | null;
  awaitingAdvance: boolean;
};

export type FabriqueGameState = {
  table: number;
  tier: FabriqueTier;
  step: FabriqueStep;
  observe: FabriqueObserveState;
  complete: FabriqueCompleteState;
  build: FabriqueBuildState;
  play: FabriquePlayState;
  tableComplete: boolean;
};

export const FABRIQUE_GAME_ID = "fabrique-tables";
export const FABRIQUE_MIN_TABLE = 2;
export const FABRIQUE_MAX_TABLE = 12;
export const FABRIQUE_PRODUCTS_COUNT = 10;
