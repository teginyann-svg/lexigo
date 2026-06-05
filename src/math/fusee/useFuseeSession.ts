import React from "react";
import type { Session } from "@supabase/supabase-js";
import {
  continueAfterFuseeFeedback,
  createFuseeGameState,
  mergeFuseeProgressOnWin,
  submitFuseeAnswer,
} from "./fuseeGame";
import type { FuseeGameState, FuseeProgressPayload } from "./fuseeTypes";
import { emptyFuseeProgress } from "./fuseeGame";
import { fetchFuseeProgress, putFuseeProgress } from "../../api/fuseeProgress";
import {
  getCachedFuseeProgress,
  setCachedFuseeProgress,
} from "./fuseeProgressCache";

type UseFuseeSessionOptions = {
  levelId: number;
  annee: string;
  session: Session | null;
  initialProgress?: FuseeProgressPayload | null;
};

export function useFuseeSession({
  levelId,
  annee,
  session,
  initialProgress,
}: UseFuseeSessionOptions) {
  const [state, setState] = React.useState<FuseeGameState>(() => createFuseeGameState(levelId));
  const [progress, setProgress] = React.useState<FuseeProgressPayload>(
    initialProgress ?? emptyFuseeProgress(),
  );
  const questionStartedAt = React.useRef(Date.now());
  const saveTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedProgressRef = React.useRef(progress);

  React.useEffect(() => {
    savedProgressRef.current = progress;
  }, [progress]);

  React.useEffect(() => {
    setState(createFuseeGameState(levelId));
    questionStartedAt.current = Date.now();
  }, [levelId]);

  React.useEffect(() => {
    if (initialProgress) setProgress(initialProgress);
  }, [initialProgress]);

  const scheduleSave = React.useCallback(
    (next: FuseeProgressPayload) => {
      if (!session) return;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        setCachedFuseeProgress(session.user.id, annee, next);
        void putFuseeProgress(session, annee, next).catch((e) => {
          console.warn("[fusee] save progress:", e instanceof Error ? e.message : e);
        });
      }, 500);
    },
    [annee, session],
  );

  React.useEffect(() => {
    if (state.phase !== "won") return;
    const merged = mergeFuseeProgressOnWin(savedProgressRef.current, levelId, state.score, state.errors);
    setProgress(merged);
    scheduleSave(merged);
  }, [state.phase, state.score, state.errors, levelId, scheduleSave]);

  React.useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  const answer = React.useCallback((choice: number) => {
    const elapsedMs = Date.now() - questionStartedAt.current;
    setState((prev) => submitFuseeAnswer(prev, choice, elapsedMs));
  }, []);

  const continueAfterFeedback = React.useCallback(() => {
    setState((prev) => continueAfterFuseeFeedback(prev));
    questionStartedAt.current = Date.now();
  }, []);

  React.useEffect(() => {
    if (state.phase === "playing" && state.lastFeedback?.correct) {
      questionStartedAt.current = Date.now();
    }
  }, [state.question.a, state.question.b, state.phase, state.lastFeedback?.correct]);

  const restart = React.useCallback(() => {
    setState(createFuseeGameState(levelId));
    questionStartedAt.current = Date.now();
  }, [levelId]);

  return {
    state,
    progress,
    answer,
    continueAfterFeedback,
    restart,
  };
}

export function useFuseeProgressLoader(annee: string, session: Session | null) {
  const userId = session?.user.id;
  const [progress, setProgress] = React.useState<FuseeProgressPayload | null>(() =>
    userId ? (getCachedFuseeProgress(userId, annee) ?? null) : null,
  );
  const [loading, setLoading] = React.useState(() =>
    Boolean(session && userId && !getCachedFuseeProgress(userId, annee)),
  );

  React.useEffect(() => {
    if (!session || !userId) {
      setProgress(null);
      setLoading(false);
      return;
    }

    const cached = getCachedFuseeProgress(userId, annee);
    if (cached) {
      setProgress(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }

    let cancelled = false;
    void fetchFuseeProgress(session, annee)
      .then((row) => {
        if (cancelled) return;
        setCachedFuseeProgress(userId, annee, row.payload);
        setProgress(row.payload);
      })
      .catch(() => {
        if (cancelled) return;
        const fallback = emptyFuseeProgress();
        setCachedFuseeProgress(userId, annee, fallback);
        setProgress(fallback);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [annee, session, userId]);

  return { progress, loading };
}
