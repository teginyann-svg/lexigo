import { getFuseeLevel } from "./fuseeLevels";
import { applyAsteroidFieldDamage, climbAltitudeOneTier, dropAltitudeOneTier } from "./fuseeAltitude";
import { bumpError, genererChoix, pickQuestion } from "./fuseeQuestion";
import {
  FUSEE_CRUISE_ALTITUDE,
  FUSEE_DISTANCE_GAIN,
  FUSEE_ENERGY_INITIAL,
  FUSEE_ENERGY_WRONG,
  FUSEE_FAST_BONUS,
  FUSEE_FAST_BONUS_MS,
  FUSEE_SCORE_GAIN,
  type FuseeGameState,
  type FuseeProgressPayload,
} from "./fuseeTypes";

export function createFuseeGameState(levelId: number, rng: () => number = Math.random): FuseeGameState {
  const level = getFuseeLevel(levelId);
  if (!level) throw new Error(`Niveau inconnu: ${levelId}`);

  const question = pickQuestion(level.tables, [], rng);
  return {
    levelId: level.id,
    targetDistance: level.targetDistance,
    tables: level.tables,
    distance: 0,
    altitude: FUSEE_CRUISE_ALTITUDE,
    energy: FUSEE_ENERGY_INITIAL,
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
    const distance = state.distance + FUSEE_DISTANCE_GAIN;
    const fastBonus = elapsedMs < FUSEE_FAST_BONUS_MS ? FUSEE_FAST_BONUS : 0;
    const score = state.score + FUSEE_SCORE_GAIN + fastBonus;
    const phase = distance >= state.targetDistance ? "won" : "playing";
    const nextQuestion =
      phase === "playing"
        ? pickQuestion(state.tables, state.errors, rng)
        : state.question;

    return {
      ...state,
      distance,
      altitude: climbAltitudeOneTier(state.altitude),
      score,
      phase,
      question: nextQuestion,
      choices: phase === "playing" ? genererChoix(nextQuestion.answer, rng) : state.choices,
      lastFeedback: { correct: true, chosen: choice, correctAnswer: question.answer },
      feedbackPulse: state.feedbackPulse + 1,
    };
  }

  const altitude = dropAltitudeOneTier(state.altitude);
  let energy = Math.max(0, state.energy - FUSEE_ENERGY_WRONG);
  energy = applyAsteroidFieldDamage(altitude, energy);
  const errors = bumpError(state.errors, question.a, question.b);
  const phase = energy <= 0 ? "lost" : "feedback";

  return {
    ...state,
    altitude,
    energy,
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

  let energy = applyAsteroidFieldDamage(state.altitude, state.energy);
  if (energy <= 0) {
    return { ...state, energy: 0, phase: "lost" };
  }

  const question = pickQuestion(state.tables, state.errors, rng);
  return {
    ...state,
    energy,
    phase: "playing",
    question,
    choices: genererChoix(question.answer, rng),
    lastFeedback: null,
  };
}

export function mergeFuseeProgressOnWin(
  payload: FuseeProgressPayload,
  levelId: number,
  score: number,
  errors: import("./fuseeTypes").FuseeErrorEntry[],
): FuseeProgressPayload {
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

export function emptyFuseeProgress(): FuseeProgressPayload {
  return {
    levelsCompleted: [],
    bestScores: {},
    lastLevel: null,
    weakFacts: [],
  };
}
