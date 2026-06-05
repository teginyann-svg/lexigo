import {
  genererChoixFabrique,
  pickRandomBlankIndices,
  repeatedAdditionHelp,
  seededShuffle,
  shuffleSeed,
  tableProducts,
} from "./fabriqueHelpers";
import {
  FABRIQUE_PRODUCTS_COUNT,
  type FabriqueCompleteSlot,
  type FabriqueCompleteState,
  type FabriqueGameState,
  type FabriquePlayQuestion,
  type FabriquePlayState,
  type FabriqueProgressPayload,
  type FabriqueStep,
  type FabriqueTableProgress,
  type FabriqueTier,
} from "./fabriqueTypes";

export function emptyFabriqueProgress(): FabriqueProgressPayload {
  return { tables: {} };
}

export function defaultTableProgress(): FabriqueTableProgress {
  return { tierCompleted: 0 };
}

export function getTableProgress(
  progress: FabriqueProgressPayload,
  table: number,
): FabriqueTableProgress {
  return progress.tables[String(table)] ?? defaultTableProgress();
}

/** Les 3 niveaux de la table sont terminés. */
export function isTableFullyRepaired(progress: FabriqueProgressPayload, table: number): boolean {
  return getTableProgress(progress, table).tierCompleted >= 3;
}

export function nextTierForTable(progress: FabriqueProgressPayload, table: number): FabriqueTier | null {
  const tp = getTableProgress(progress, table);
  if (tp.tierCompleted >= 3) return null;
  return (tp.tierCompleted + 1) as FabriqueTier;
}

/** Plus haut niveau jouable (progression + rejeu des niveaux déjà terminés). */
export function maxPlayableTier(progress: FabriqueProgressPayload, table: number): FabriqueTier {
  const tp = getTableProgress(progress, table);
  if (tp.tierCompleted >= 3) return 3;
  return (tp.tierCompleted + 1) as FabriqueTier;
}

/** Borne le tier demandé dans l’URL à la progression enregistrée. */
export function resolvePlayTier(
  progress: FabriqueProgressPayload,
  table: number,
  requested: number,
): FabriqueTier {
  const max = maxPlayableTier(progress, table);
  if (requested === 2) return Math.min(2, max) as FabriqueTier;
  if (requested === 3) return Math.min(3, max) as FabriqueTier;
  return 1;
}

export function createCompleteState(
  table: number,
  tier: FabriqueTier,
  rng: () => number = Math.random,
): FabriqueCompleteState {
  const blanks = new Set(pickRandomBlankIndices(tier, rng));
  const slots: FabriqueCompleteSlot[] = Array.from({ length: FABRIQUE_PRODUCTS_COUNT }, (_, i) => ({
    multiplier: i + 1,
    hidden: blanks.has(i),
    userValue: blanks.has(i) ? "" : String(table * (i + 1)),
  }));
  return { slots };
}

export function createBuildState(table: number, tier: FabriqueTier) {
  const products = tableProducts(table);
  return {
    shuffled: seededShuffle(products, shuffleSeed(table, tier)),
    placed: Array.from({ length: FABRIQUE_PRODUCTS_COUNT }, () => null as number | null),
    selectedChip: null as number | null,
  };
}

function playMultipliersForTier(table: number, tier: FabriqueTier): number[] {
  const base = Array.from({ length: FABRIQUE_PRODUCTS_COUNT }, (_, i) => i + 1);
  if (tier === 3) {
    return seededShuffle(base, shuffleSeed(table, tier + 99));
  }
  return base;
}

export function createPlayState(
  table: number,
  tier: FabriqueTier,
  rng: () => number = Math.random,
): FabriquePlayState {
  const multipliers = playMultipliersForTier(table, tier);
  const queue: FabriquePlayQuestion[] = multipliers.map((multiplier) => ({
    multiplier,
    answer: table * multiplier,
  }));
  return {
    queue,
    currentIndex: 0,
    showHelp: false,
    helpText: "",
    lastCorrect: null,
    awaitingAdvance: false,
  };
}

export function createFabriqueGameState(
  table: number,
  tier: FabriqueTier,
  rng: () => number = Math.random,
): FabriqueGameState {
  const steps = stepsForTier(tier);
  return {
    table,
    tier,
    step: steps[0] ?? "observe",
    observe: {
      revealedCount: steps.includes("observe") ? 0 : FABRIQUE_PRODUCTS_COUNT,
    },
    complete: createCompleteState(table, tier, rng),
    build: createBuildState(table, tier),
    play: createPlayState(table, tier, rng),
    tableComplete: false,
  };
}

export function advanceObserve(state: FabriqueGameState): FabriqueGameState {
  if (state.step !== "observe") return state;
  if (state.observe.revealedCount >= FABRIQUE_PRODUCTS_COUNT) {
    return { ...state, step: "complete" };
  }
  return { ...state, observe: { revealedCount: state.observe.revealedCount + 1 } };
}

export function setCompleteValue(
  state: FabriqueGameState,
  index: number,
  value: string,
): FabriqueGameState {
  if (state.step !== "complete") return state;
  const slots = state.complete.slots.map((s, i) =>
    i === index ? { ...s, userValue: value.replace(/\D/g, "") } : s,
  );
  return { ...state, complete: { slots } };
}

export function stepsForTier(tier: FabriqueTier): FabriqueStep[] {
  if (tier === 2) return ["complete", "play"];
  if (tier === 3) return ["complete", "play"];
  return ["observe", "complete", "build", "play"];
}

export function stepCountForTier(tier: FabriqueTier): number {
  return stepsForTier(tier).length;
}

export function validateComplete(state: FabriqueGameState): FabriqueGameState | "invalid" {
  if (state.step !== "complete") return state;
  const { table } = state;
  for (const slot of state.complete.slots) {
    const expected = String(table * slot.multiplier);
    if (slot.userValue !== expected) return "invalid";
  }
  const steps = stepsForTier(state.tier);
  const nextStep = steps[steps.indexOf("complete") + 1] ?? "play";
  return { ...state, step: nextStep };
}

export function selectBuildChip(state: FabriqueGameState, value: number): FabriqueGameState {
  if (state.step !== "build") return state;
  const used = state.build.placed.filter((v) => v === value).length;
  const available = state.build.shuffled.filter((v) => v === value).length;
  if (used >= available) return state;
  return { ...state, build: { ...state.build, selectedChip: value } };
}

export function placeBuildChip(state: FabriqueGameState, slotIndex: number): FabriqueGameState {
  if (state.step !== "build" || state.build.selectedChip === null) return state;
  if (state.build.placed[slotIndex] !== null) return state;
  const placed = [...state.build.placed];
  placed[slotIndex] = state.build.selectedChip;
  return {
    ...state,
    build: { ...state.build, placed, selectedChip: null },
  };
}

export function clearBuildSlot(state: FabriqueGameState, slotIndex: number): FabriqueGameState {
  if (state.step !== "build") return state;
  const placed = [...state.build.placed];
  placed[slotIndex] = null;
  return { ...state, build: { ...state.build, placed, selectedChip: null } };
}

export function validateBuild(state: FabriqueGameState): FabriqueGameState | "invalid" {
  if (state.step !== "build") return state;
  const expected = tableProducts(state.table);
  for (let i = 0; i < expected.length; i += 1) {
    if (state.build.placed[i] !== expected[i]) return "invalid";
  }
  return { ...state, step: "play" };
}

export function submitPlayAnswer(
  state: FabriqueGameState,
  choice: number,
): FabriqueGameState {
  if (state.step !== "play") return state;
  if (state.play.awaitingAdvance) return state;
  const current = state.play.queue[state.play.currentIndex];
  if (!current) return state;

  if (choice === current.answer) {
    return {
      ...state,
      play: {
        ...state.play,
        showHelp: false,
        helpText: "",
        lastCorrect: true,
        awaitingAdvance: true,
      },
    };
  }

  const helpText = repeatedAdditionHelp(state.table, current.multiplier);
  const queue = [...state.play.queue];
  queue.push({ ...current });

  return {
    ...state,
    play: {
      ...state.play,
      queue,
      showHelp: true,
      helpText,
      lastCorrect: false,
      awaitingAdvance: false,
    },
  };
}

export function advancePlayAfterCelebrate(state: FabriqueGameState): FabriqueGameState {
  if (state.step !== "play" || !state.play.awaitingAdvance) return state;

  const nextIndex = state.play.currentIndex + 1;
  const play = {
    ...state.play,
    currentIndex: nextIndex,
    awaitingAdvance: false,
    lastCorrect: null,
  };

  if (nextIndex >= state.play.queue.length) {
    return { ...state, play, tableComplete: true };
  }

  return { ...state, play };
}

export function dismissPlayHelp(state: FabriqueGameState): FabriqueGameState {
  if (state.step !== "play") return state;
  return {
    ...state,
    play: { ...state.play, showHelp: false, helpText: "", lastCorrect: null, awaitingAdvance: false },
  };
}

export function mergeFabriqueProgressOnComplete(
  progress: FabriqueProgressPayload,
  table: number,
  tier: FabriqueTier,
): FabriqueProgressPayload {
  const key = String(table);
  const prev = getTableProgress(progress, table);
  const tierCompleted = Math.max(prev.tierCompleted, tier) as 0 | 1 | 2 | 3;
  const tables = {
    ...progress.tables,
    [key]: {
      tierCompleted,
    },
  };
  return { tables };
}

/** Fusionne deux snapshots (ex. API + localStorage) en gardant la meilleure progression. */
export function mergeFabriqueProgress(
  a: FabriqueProgressPayload,
  b: FabriqueProgressPayload,
): FabriqueProgressPayload {
  const tables: FabriqueProgressPayload["tables"] = { ...a.tables };
  for (const [key, tp] of Object.entries(b.tables)) {
    const prev = tables[key]?.tierCompleted ?? 0;
    const next = Math.max(prev, tp.tierCompleted) as 0 | 1 | 2 | 3;
    tables[key] = { tierCompleted: next };
  }
  return { tables };
}

export function stepLabel(step: FabriqueStep): string {
  switch (step) {
    case "observe":
      return "Observer";
    case "complete":
      return "Compléter";
    case "build":
      return "Construire";
    case "play":
      return "Jouer";
  }
}

export function stepIndex(step: FabriqueStep, tier: FabriqueTier): number {
  const idx = stepsForTier(tier).indexOf(step);
  return idx >= 0 ? idx + 1 : 1;
}

export function playChoicesForCurrent(
  state: FabriqueGameState,
  rng?: () => number,
): number[] {
  const current = state.play.queue[state.play.currentIndex];
  if (!current) return [];
  const seed = state.table * 1000 + state.tier * 100 + current.multiplier;
  let s = seed;
  const stableRng = rng ?? (() => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return (s % 1000) / 1000;
  });
  return genererChoixFabrique(current.answer, stableRng);
}
