import { getFuseeLevel } from "./fuseeLevels";
import { bumpError, genererChoix, pickQuestion } from "./fuseeQuestion";
import {
  FUSEE_ALTITUDE_GAIN,
  FUSEE_FAST_BONUS,
  FUSEE_FAST_BONUS_MS,
  FUSEE_FUEL_PENALTY,
  FUSEE_INITIAL_FUEL,
  FUSEE_SCORE_GAIN,
  type FuseeGameState,
} from "./fuseeTypes";

export function createFuseeGameState(levelId: number, rng: () => number = Math.random): FuseeGameState {
  const level = getFuseeLevel(levelId);
  if (!level) throw new Error(`Niveau inconnu: ${levelId}`);

  const question = pickQuestion(level.minTable, level.maxTable, [], rng);
  return {
    levelId: level.id,
    targetAltitude: level.targetAltitude,
    minTable: level.minTable,
    maxTable: level.maxTable,
    altitude: 0,
    fuel: FUSEE_INITIAL_FUEL,
    score: 0,
    phase: "playing",
    question,
    choices: genererChoix(question.answer, rng),
    errors: [],
    lastFeedback: null,
    feedbackPulse: 0,
  };
}

export function submitFuseeAnswer(
  state: FuseeGameState,
  choice: number,
  elapsedMs: number,
  rng: () => number = Math.random,
): FuseeGameState {
  if (state.phase !== "playing") return state;

  const { question } = state;
  const correct = choice === question.answer;

  if (correct) {
    const altitude = state.altitude + FUSEE_ALTITUDE_GAIN;
    const fastBonus = elapsedMs < FUSEE_FAST_BONUS_MS ? FUSEE_FAST_BONUS : 0;
    const score = state.score + FUSEE_SCORE_GAIN + fastBonus;
    const phase = altitude >= state.targetAltitude ? "won" : "playing";
    const nextQuestion =
      phase === "playing"
        ? pickQuestion(state.minTable, state.maxTable, state.errors, rng)
        : state.question;

    return {
      ...state,
      altitude,
      score,
      phase,
      question: nextQuestion,
      choices: phase === "playing" ? genererChoix(nextQuestion.answer, rng) : state.choices,
      lastFeedback: { correct: true, chosen: choice, correctAnswer: question.answer },
      feedbackPulse: state.feedbackPulse + 1,
    };
  }

  const fuel = Math.max(0, state.fuel - FUSEE_FUEL_PENALTY);
  const errors = bumpError(state.errors, question.a, question.b);
  const phase = fuel <= 0 ? "lost" : "feedback";

  return {
    ...state,
    fuel,
    errors,
    phase,
    lastFeedback: { correct: false, chosen: choice, correctAnswer: question.answer },
    feedbackPulse: state.feedbackPulse + 1,
  };
}

export function continueAfterFuseeFeedback(
  state: FuseeGameState,
  rng: () => number = Math.random,
): FuseeGameState {
  if (state.phase !== "feedback") return state;

  const question = pickQuestion(state.minTable, state.maxTable, state.errors, rng);
  return {
    ...state,
    phase: "playing",
    question,
    choices: genererChoix(question.answer, rng),
    lastFeedback: null,
  };
}

export function mergeFuseeProgressOnWin(
  payload: import("./fuseeTypes").FuseeProgressPayload,
  levelId: number,
  score: number,
  errors: import("./fuseeTypes").FuseeErrorEntry[],
): import("./fuseeTypes").FuseeProgressPayload {
  const levelsCompleted = payload.levelsCompleted.includes(levelId)
    ? payload.levelsCompleted
    : [...payload.levelsCompleted, levelId].sort((a, b) => a - b);
  const key = String(levelId);
  const prevBest = payload.bestScores[key] ?? 0;
  return {
    levelsCompleted,
    bestScores: { ...payload.bestScores, [key]: Math.max(prevBest, score) },
    lastLevel: levelId,
    weakFacts: errors.filter((e) => e.count > 0).slice(0, 20),
  };
}

export function emptyFuseeProgress(): import("./fuseeTypes").FuseeProgressPayload {
  return {
    levelsCompleted: [],
    bestScores: {},
    lastLevel: null,
    weakFacts: [],
  };
}
