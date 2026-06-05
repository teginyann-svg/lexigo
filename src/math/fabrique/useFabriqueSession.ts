import React from "react";
import type { Session } from "@supabase/supabase-js";
import { fetchFabriqueProgress, putFabriqueProgress } from "../../api/fabriqueProgress";
import {
  loadFabriqueProgressLocal,
  saveFabriqueProgressLocal,
} from "./fabriqueProgressStorage";
import {
  advanceObserve,
  advancePlayAfterCelebrate,
  clearBuildSlot,
  createFabriqueGameState,
  dismissPlayHelp,
  emptyFabriqueProgress,
  mergeFabriqueProgress,
  mergeFabriqueProgressOnComplete,
  placeBuildChip,
  playChoicesForCurrent,
  selectBuildChip,
  setCompleteValue,
  stepCountForTier,
  stepIndex,
  stepLabel,
  submitPlayAnswer,
  validateBuild,
  validateComplete,
} from "./fabriqueGame";
import type {
  FabriqueGameState,
  FabriqueProgressPayload,
  FabriqueTier,
} from "./fabriqueTypes";

type UseFabriqueSessionOptions = {
  table: number;
  tier: FabriqueTier;
  annee: string;
  session: Session | null;
  initialProgress?: FabriqueProgressPayload | null;
  onComplete?: (progress: FabriqueProgressPayload) => void;
};

function mergeWithLocal(annee: string, remote: FabriqueProgressPayload): FabriqueProgressPayload {
  const local = loadFabriqueProgressLocal(annee);
  return mergeFabriqueProgress(remote, local);
}

function persistProgress(annee: string, payload: FabriqueProgressPayload): FabriqueProgressPayload {
  saveFabriqueProgressLocal(annee, payload);
  return payload;
}

export function useFabriqueProgressLoader(annee: string, session: Session | null) {
  const [progress, setProgressState] = React.useState<FabriqueProgressPayload>(() =>
    loadFabriqueProgressLocal(annee),
  );
  const [loading, setLoading] = React.useState(Boolean(session));

  const setProgress = React.useCallback(
    (value: React.SetStateAction<FabriqueProgressPayload>) => {
      setProgressState((prev) => {
        const next = typeof value === "function" ? value(prev) : value;
        return persistProgress(annee, next);
      });
    },
    [annee],
  );

  React.useEffect(() => {
    const local = loadFabriqueProgressLocal(annee);
    setProgressState(local);

    if (!session) {
      setLoading(false);
      return;
    }

    let mounted = true;
    void (async () => {
      setLoading(true);
      try {
        const res = await fetchFabriqueProgress(session, annee);
        if (mounted) setProgress(mergeWithLocal(annee, res.payload));
      } catch (e) {
        console.warn("[fabrique] load progress:", e instanceof Error ? e.message : e);
        if (mounted) setProgressState(loadFabriqueProgressLocal(annee));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [annee, session, setProgress]);

  /** Recharge au retour sur le catalogue (après une partie). */
  const reload = React.useCallback(async () => {
    const local = loadFabriqueProgressLocal(annee);
    setProgressState(local);

    if (!session) return;

    try {
      const res = await fetchFabriqueProgress(session, annee);
      setProgress(mergeWithLocal(annee, res.payload));
    } catch (e) {
      console.warn("[fabrique] reload progress:", e instanceof Error ? e.message : e);
      setProgressState(loadFabriqueProgressLocal(annee));
    }
  }, [annee, session, setProgress]);

  React.useEffect(() => {
    const onFocus = () => void reload();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [reload]);

  return { progress, loading, setProgress, reload };
}

export function useFabriqueSession({
  table,
  tier,
  annee,
  session,
  initialProgress,
  onComplete,
}: UseFabriqueSessionOptions) {
  const [state, setState] = React.useState<FabriqueGameState>(() =>
    createFabriqueGameState(table, tier),
  );
  const [progress, setProgress] = React.useState<FabriqueProgressPayload>(
    initialProgress ?? emptyFabriqueProgress(),
  );
  const [completeError, setCompleteError] = React.useState(false);
  const [buildError, setBuildError] = React.useState(false);
  const [stepFeedback, setStepFeedback] = React.useState<"correct" | null>(null);
  const pendingStateRef = React.useRef<FabriqueGameState | null>(null);
  const saveTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const celebrateTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const completionHandledRef = React.useRef(false);
  const savedProgressRef = React.useRef<FabriqueProgressPayload>(
    initialProgress ?? emptyFabriqueProgress(),
  );

  const FABRIQUE_CELEBRATE_MS = 2400;

  React.useEffect(() => {
    savedProgressRef.current = progress;
  }, [progress]);

  React.useEffect(() => {
    if (!initialProgress) return;
    savedProgressRef.current = mergeFabriqueProgress(initialProgress, savedProgressRef.current);
    setProgress(savedProgressRef.current);
  }, [initialProgress]);

  React.useEffect(() => {
    if (celebrateTimer.current) clearTimeout(celebrateTimer.current);
    pendingStateRef.current = null;
    setStepFeedback(null);
    setState(createFabriqueGameState(table, tier));
    setCompleteError(false);
    setBuildError(false);
    completionHandledRef.current = false;
  }, [table, tier]);

  const scheduleSave = React.useCallback(
    (next: FabriqueProgressPayload) => {
      if (!session) return;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        void putFabriqueProgress(session, annee, next).catch((e) => {
          console.warn("[fabrique] save progress:", e instanceof Error ? e.message : e);
        });
      }, 500);
    },
    [annee, session],
  );

  React.useEffect(() => {
    if (!state.tableComplete || completionHandledRef.current) return;
    completionHandledRef.current = true;

    const next = mergeFabriqueProgressOnComplete(
      savedProgressRef.current,
      state.table,
      state.tier,
    );
    savedProgressRef.current = next;
    setProgress(next);
    onComplete?.(next);

    saveFabriqueProgressLocal(annee, next);
    if (session) {
      void putFabriqueProgress(session, annee, next).catch((e) => {
        console.warn("[fabrique] save progress:", e instanceof Error ? e.message : e);
      });
    }
  }, [state.tableComplete, state.table, state.tier, session, annee, onComplete]);

  React.useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      if (celebrateTimer.current) clearTimeout(celebrateTimer.current);
    };
  }, []);

  React.useEffect(() => {
    const awaitingPlay = state.play.awaitingAdvance;
    const awaitingStep = stepFeedback === "correct" && pendingStateRef.current !== null;
    if (!awaitingPlay && !awaitingStep) return;

    celebrateTimer.current = setTimeout(() => {
      if (awaitingPlay) {
        setState((s) => advancePlayAfterCelebrate(s));
      } else if (pendingStateRef.current) {
        setState(pendingStateRef.current);
        pendingStateRef.current = null;
        setStepFeedback(null);
      }
    }, FABRIQUE_CELEBRATE_MS);

    return () => {
      if (celebrateTimer.current) clearTimeout(celebrateTimer.current);
    };
  }, [state.play.awaitingAdvance, state.play.currentIndex, state.step, stepFeedback]);

  const dismissFeedback = React.useCallback(() => {
    if (celebrateTimer.current) {
      clearTimeout(celebrateTimer.current);
      celebrateTimer.current = null;
    }

    setCompleteError(false);
    setBuildError(false);

    if (pendingStateRef.current) {
      const next = pendingStateRef.current;
      pendingStateRef.current = null;
      setStepFeedback(null);
      setState(next);
      return;
    }

    setState((s) => {
      if (s.play.awaitingAdvance) {
        return advancePlayAfterCelebrate(s);
      }
      if (s.play.showHelp) {
        return dismissPlayHelp(s);
      }
      return s;
    });
  }, []);

  const choices = React.useMemo(() => playChoicesForCurrent(state), [state]);

  const celebrating = stepFeedback === "correct" || state.play.awaitingAdvance;

  return {
    state,
    progress,
    choices,
    completeError,
    buildError,
    celebrating,
    stepLabel: stepLabel(state.step),
    stepIndex: stepIndex(state.step, state.tier),
    stepCount: stepCountForTier(state.tier),
    advanceObserve: () => setState((s) => advanceObserve(s)),
    setCompleteValue: (index: number, value: string) => {
      setCompleteError(false);
      setStepFeedback(null);
      setState((s) => setCompleteValue(s, index, value));
    },
    validateComplete: () => {
      if (celebrating) return;
      setState((s) => {
        const result = validateComplete(s);
        if (result === "invalid") {
          setCompleteError(true);
          return s;
        }
        setCompleteError(false);
        pendingStateRef.current = result;
        setStepFeedback("correct");
        return s;
      });
    },
    selectBuildChip: (value: number) => {
      setBuildError(false);
      setStepFeedback(null);
      setState((s) => selectBuildChip(s, value));
    },
    placeBuildChip: (slotIndex: number) => {
      setBuildError(false);
      setStepFeedback(null);
      setState((s) => placeBuildChip(s, slotIndex));
    },
    clearBuildSlot: (slotIndex: number) => {
      setBuildError(false);
      setStepFeedback(null);
      setState((s) => clearBuildSlot(s, slotIndex));
    },
    validateBuild: () => {
      if (celebrating) return;
      setState((s) => {
        const result = validateBuild(s);
        if (result === "invalid") {
          setBuildError(true);
          return s;
        }
        setBuildError(false);
        pendingStateRef.current = result;
        setStepFeedback("correct");
        return s;
      });
    },
    submitPlayAnswer: (choice: number) => setState((s) => submitPlayAnswer(s, choice)),
    dismissPlayHelp: () => setState((s) => dismissPlayHelp(s)),
    dismissFeedback,
  };
}
