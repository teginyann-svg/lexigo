import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { VocabEntry } from "../../../api/types";
import {
  currentBatchEntryId,
  initBatchQueue,
  isBatchQueueEmpty,
  markBatchKnown,
  markBatchUnknown,
  type SwipeBatchQueueState,
} from "./swipeBatchQueue";
import { SWIPE_SET_SIZE } from "./swipeConstants";
import {
  nextSetWordIds,
  playableEntryIdsInOrder,
  setIndexFromOffset,
  totalSets,
} from "./swipeSetPlan";
import {
  advanceListProgress,
  appendSetFirstAttemptStats,
  getListFirstAttemptKnown,
  getListFirstAttemptMissed,
  getListWordsCompleted,
  loadSwipeProgress,
  parseSwipeListProgress,
  persistPartialSetProgress,
  resetListProgress,
  retreatListProgress,
  retreatSetFirstAttemptStats,
  xpGainForKnown,
  xpLossForUnknown,
  type SwipeListProgress,
  type SwipeProgress,
} from "./swipeProgress";
import {
  useSwipeServerProgress,
  type SwipeServerProgressStatus,
} from "./useSwipeServerProgress";
import {
  allMissedIdsFromSets,
  buildSetResult,
  mergeSetResultsAfterPass,
  type SwipeSetResult,
} from "./swipeSetResults";

export type { SwipeSetResult } from "./swipeSetResults";

/**
 * Phases de la session Swipe :
 *  - `title`            : écran d'accueil.
 *  - `playing`          : le joueur swipe les cartes du pass courant.
 *  - `passRecap`        : pass terminé avec des mots ratés ; on liste les ratés et on propose
 *                         de les retenter (« Retenter les N mots »).
 *  - `continuePrompt`   : set terminé (tous les mots connus) ; on demande s'il veut
 *                         10 mots de plus ou s'arrêter là.
 *  - `summary`          : fin de session (le joueur a refusé de continuer, ou la liste est terminée).
 */
export type SwipeSessionPhase =
  | "title"
  | "playing"
  | "passRecap"
  | "continuePrompt"
  | "summary";

export type SwipePassRecapItem = {
  entryId: string;
  known: boolean;
};

/** Index 0-based du mot en cours dans le set (1er pass ou retry inclus). */
function liveWordIndexInSet(setLen: number, passIdsLen: number, passWordIndex: number): number {
  if (setLen <= 0) return 0;
  const isFullPass = passIdsLen === setLen;
  return isFullPass ? passWordIndex : setLen - passIdsLen + passWordIndex;
}

export type SwipeSessionSummary = {
  /** Cartes swipées au total dans la session (passes successifs et sets enchaînés compris). */
  wordsSeen: number;
  /** Swipes droite (« connu ») au total dans la session. */
  wordsMastered: number;
  /** Plus longue série de « connu » consécutifs sur la session. */
  bestStreak: number;
  /** XP cumulée sur la session (non persistée). */
  sessionXp: number;
  /** Nombre de sets enchaînés et complétés avec succès dans la session. */
  setsCompleted: number;
  /** True si l'utilisateur a refusé de continuer alors qu'il restait des mots dans la liste. */
  stoppedByUser: boolean;
  /** True si la liste entière a été terminée à l'issue de la session. */
  listFinished: boolean;
  /** Mots uniques rencontrés (= session ou liste entière si `listFinished`). */
  firstAttemptSeen: number;
  /** Connus dès la 1ʳᵉ tentative (= session ou liste entière si `listFinished`). */
  firstAttemptKnown: number;
  /** Ratés à la 1ʳᵉ tentative (liste entière uniquement si `listFinished`). */
  firstAttemptMissed?: number;
  /** Résultats (1ʳᵉ tentative) pour chaque set terminé dans la session. */
  setResults: SwipeSetResult[];
};

export function useSwipeSession(options: {
  listDataId: string | undefined;
  dataPresent: boolean;
  entries: readonly VocabEntry[];
  /** Session enfant — progression serveur (étape 7). */
  childSessionToken?: string;
}) {
  const { listDataId, dataPresent, entries, childSessionToken } = options;

  const entryIdsKey = useMemo(() => entries.map((e) => e.id).join("\0"), [entries]);

  const [phase, setPhase] = useState<SwipeSessionPhase>("title");
  const [progress, setProgress] = useState<SwipeProgress>(() => ({ lists: {} }));
  const [progressReady, setProgressReady] = useState(() => !childSessionToken);
  const [progressStatus, setProgressStatus] = useState<SwipeServerProgressStatus>({
    kind: childSessionToken ? "loading" : "idle",
  });

  const applyListProgress = useCallback((listProgress: SwipeListProgress) => {
    if (!listDataId) return;
    setProgress((prev) => ({
      ...prev,
      lists: { ...prev.lists, [listDataId]: listProgress },
    }));
  }, [listDataId]);

  useSwipeServerProgress({
    listDataId,
    dataPresent,
    childSessionToken,
    onLoaded: applyListProgress,
    onStatus: (status) => {
      setProgressStatus(status);
      if (status.kind === "ready") setProgressReady(true);
      if (status.kind === "forbidden") setProgressReady(false);
      if (status.kind === "error") {
        if (listDataId) {
          setProgress((prev) => ({
            ...prev,
            lists: {
              ...prev.lists,
              [listDataId]: loadSwipeProgress().lists[listDataId] ?? parseSwipeListProgress(null),
            },
          }));
        }
        setProgressReady(true);
      }
    },
  });

  useEffect(() => {
    if (childSessionToken || !dataPresent) return;
    setProgress(loadSwipeProgress());
    setProgressReady(true);
    setProgressStatus({ kind: "ready" });
  }, [childSessionToken, dataPresent, listDataId]);

  // Set en cours
  /** Mots du set en cours (taille = SWIPE_SET_SIZE max). Sert de référence pour l'avancée du progrès. */
  const [setBaseWordIds, setSetBaseWordIds] = useState<string[]>([]);
  /** Mots à présenter dans le pass en cours (= setBaseWordIds en pass 1, ou les ratés du pass précédent). */
  const [currentPassIds, setCurrentPassIds] = useState<string[]>([]);
  /** IDs ratés dans le pass en cours (pour décider du retry ou de la fin de set). */
  const [missedInPass, setMissedInPass] = useState<string[]>([]);
  /** Carte en cours dans le pass — file linéaire (pas de cyclage interne). */
  const [batchQueue, setBatchQueue] = useState<SwipeBatchQueueState>({ activeIds: [] });
  /** Résultat par mot pour le recap du pass courant. */
  const [passResults, setPassResults] = useState<Record<string, boolean>>({});

  // Agrégats session (cumulent à travers les passes ET les sets enchaînés)
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [wordsSeen, setWordsSeen] = useState(0);
  const [wordsMastered, setWordsMastered] = useState(0);
  const [setsCompleted, setSetsCompleted] = useState(0);
  /**
   * Résultat du premier passage de chaque mot rencontré dans la session.
   *   true  = connu dès la première présentation
   *   false = raté au moins une fois (la 1ʳᵉ tentative était mauvaise)
   * Cumulé sur toute la session ; les passes de retry ne mettent PAS à jour ce dictionnaire.
   * Permet de calculer la « rétention 1ʳᵉ tentative ».
   */
  const [firstAttempt, setFirstAttempt] = useState<Record<string, boolean>>({});
  const [sessionSetResults, setSessionSetResults] = useState<SwipeSetResult[]>([]);
  const [retryingSessionMissed, setRetryingSessionMissed] = useState(false);
  const [sessionRetryReturnPhase, setSessionRetryReturnPhase] =
    useState<SwipeSessionPhase | null>(null);
  const [summary, setSummary] = useState<SwipeSessionSummary | null>(null);

  /** Compteurs session au début du set en cours (pour « Recommencer ce set »). */
  const setStartSnapshotRef = useRef({
    wordsSeen: 0,
    wordsMastered: 0,
    sessionXp: 0,
    bestStreak: 0,
    setsCompleted: 0,
  });
  const prevEntryIdsKeyRef = useRef<string | null>(null);

  // Dérivés liste / progression
  const wordsCompleted = listDataId ? getListWordsCompleted(progress, listDataId) : 0;
  const playableCount = playableEntryIdsInOrder(entries).length;
  const setIndex = setIndexFromOffset(wordsCompleted);
  const setCount = totalSets(entries);
  /** Mots du prochain set à partir du progrès en cours (vue uniquement, pour le titre). */
  const upcomingSetIds = useMemo(
    () => (listDataId ? nextSetWordIds(entries, wordsCompleted) : []),
    [entries, listDataId, wordsCompleted],
  );

  const resetToTitle = useCallback(
    (opts?: { resetPersistedProgress?: boolean }) => {
      setPhase("title");
      setSetBaseWordIds([]);
      setCurrentPassIds([]);
      setMissedInPass([]);
      setBatchQueue({ activeIds: [] });
      setPassResults({});
      setStreak(0);
      setBestStreak(0);
      setSessionXp(0);
      setWordsSeen(0);
      setWordsMastered(0);
      setSetsCompleted(0);
      setFirstAttempt({});
      setSessionSetResults([]);
      setRetryingSessionMissed(false);
      setSessionRetryReturnPhase(null);
      setSummary(null);
      if (opts?.resetPersistedProgress && listDataId) {
        setProgress((p) => resetListProgress(p, listDataId));
      }
    },
    [listDataId],
  );

  useEffect(() => {
    if (!dataPresent) return;
    const prev = prevEntryIdsKeyRef.current;
    prevEntryIdsKeyRef.current = entryIdsKey;
    if (prev !== null && prev !== entryIdsKey && listDataId) {
      setProgress((p) => resetListProgress(p, listDataId));
    }
    resetToTitle();
  }, [listDataId, dataPresent, entryIdsKey, resetToTitle]);

  /**
   * Démarre un nouveau set à partir des `wordsCompleted` courants pour la liste.
   * Conserve les agrégats session (sessionXp, bestStreak, setsCompleted, wordsSeen…)
   * — utilisé pour le départ et pour l'enchaînement « 10 mots de plus ».
   */
  const beginSetFromProgress = useCallback(
    (currentProgress: SwipeProgress) => {
      const offset = listDataId ? getListWordsCompleted(currentProgress, listDataId) : 0;
      const ids = nextSetWordIds(entries, offset);
      if (ids.length === 0) {
        // Plus de mots à jouer : la liste vient d'être terminée.
        const listKnown = listDataId ? getListFirstAttemptKnown(currentProgress, listDataId) : 0;
        const listMissed = listDataId ? getListFirstAttemptMissed(currentProgress, listDataId) : 0;
        setSummary({
          wordsSeen,
          wordsMastered,
          bestStreak,
          sessionXp,
          setsCompleted,
          stoppedByUser: false,
          listFinished: true,
          firstAttemptSeen: playableCount,
          firstAttemptKnown: listKnown,
          firstAttemptMissed: listMissed,
          setResults: sessionSetResults,
        });
        setPhase("summary");
        return;
      }
      setStartSnapshotRef.current = {
        wordsSeen,
        wordsMastered,
        sessionXp,
        bestStreak,
        setsCompleted,
      };
      setSetBaseWordIds(ids);
      setCurrentPassIds(ids);
      setMissedInPass([]);
      setPassResults({});
      setBatchQueue(initBatchQueue(ids));
      setStreak(0);
      setPhase("playing");
    },
    [entries, listDataId, wordsSeen, wordsMastered, bestStreak, sessionXp, setsCompleted, sessionSetResults, playableCount],
  );

  const startFromTitle = useCallback(() => {
    setWordsSeen(0);
    setWordsMastered(0);
    setBestStreak(0);
    setSessionXp(0);
    setSetsCompleted(0);
    setStreak(0);
    setFirstAttempt({});
    setSessionSetResults([]);
    setRetryingSessionMissed(false);
    setSessionRetryReturnPhase(null);
    setSummary(null);
    beginSetFromProgress(progress);
  }, [beginSetFromProgress, progress]);

  const beginUnknownSwipe = useCallback((): number => xpLossForUnknown(), []);

  const beginKnownSwipe = useCallback((): number => xpGainForKnown(), []);

  /**
   * Snapshot des compteurs post-swipe, passé explicitement à `handlePassEnd` pour éviter
   * de lire des valeurs périmées depuis la closure (les setters React ne sont pas synchrones).
   */
  type PassEndSnapshot = {
    wordsSeen: number;
    wordsMastered: number;
    bestStreak: number;
    sessionXp: number;
    firstAttempt: Record<string, boolean>;
    passResults: Record<string, boolean>;
  };

  /**
   * Appelé quand le batchQueue est vide en fin de pass.
   *  - s'il y a des mots ratés → passRecap (pour retenter)
   *  - sinon : set terminé → on persiste l'avance et on enchaîne (continuePrompt) ou on termine.
   */
  const startSessionMissedRetry = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    setSessionRetryReturnPhase(phase);
    setRetryingSessionMissed(true);
    setCurrentPassIds([...ids]);
    setMissedInPass([]);
    setPassResults({});
    setBatchQueue(initBatchQueue(ids));
    setStreak(0);
    setPhase("playing");
  }, [phase]);

  const handlePassEnd = useCallback(
    (missedIds: string[], snap: PassEndSnapshot) => {
      if (missedIds.length > 0) {
        setPhase("passRecap");
        return;
      }

      if (retryingSessionMissed) {
        const merged = mergeSetResultsAfterPass(sessionSetResults, snap.passResults);
        const returnPhase = sessionRetryReturnPhase ?? "continuePrompt";
        setRetryingSessionMissed(false);
        setSessionRetryReturnPhase(null);
        setSessionSetResults(merged);
        setSummary((s) => (s ? { ...s, setResults: merged } : s));
        setPhase(returnPhase);
        return;
      }

      // Set entièrement maîtrisé.
      const nextSetsCompleted = setsCompleted + 1;
      setSetsCompleted(nextSetsCompleted);
      const setResult = buildSetResult(nextSetsCompleted, setBaseWordIds, snap.firstAttempt);
      const advanceBy = setBaseWordIds.length;
      let nextProgress = progress;
      if (listDataId && advanceBy > 0) {
        nextProgress = advanceListProgress(progress, listDataId, advanceBy);
        nextProgress = appendSetFirstAttemptStats(
          nextProgress,
          listDataId,
          setResult.knownCount,
          setResult.missedCount,
        );
        setProgress(nextProgress);
      }
      const newWordsCompleted = listDataId
        ? getListWordsCompleted(nextProgress, listDataId)
        : 0;
      const listNowFinished = playableCount > 0 && newWordsCompleted >= playableCount;
      if (listNowFinished) {
        const listKnown = listDataId ? getListFirstAttemptKnown(nextProgress, listDataId) : 0;
        const listMissed = listDataId ? getListFirstAttemptMissed(nextProgress, listDataId) : 0;
        setSummary({
          wordsSeen: snap.wordsSeen,
          wordsMastered: snap.wordsMastered,
          bestStreak: snap.bestStreak,
          sessionXp: snap.sessionXp,
          setsCompleted: nextSetsCompleted,
          stoppedByUser: false,
          listFinished: true,
          firstAttemptSeen: playableCount,
          firstAttemptKnown: listKnown,
          firstAttemptMissed: listMissed,
          setResults: [...sessionSetResults, setResult],
        });
        setPhase("summary");
        return;
      }
      setSessionSetResults((prev) => [...prev, setResult]);
      setPhase("continuePrompt");
    },
    [
      progress,
      listDataId,
      setBaseWordIds,
      playableCount,
      setsCompleted,
      retryingSessionMissed,
      sessionSetResults,
      sessionRetryReturnPhase,
    ],
  );

  const markKnown = useCallback(
    (xpGain: number) => {
      if (phase !== "playing" || isBatchQueueEmpty(batchQueue)) return;
      const entryId = currentBatchEntryId(batchQueue);
      if (!entryId) return;

      const nextStreak = streak + 1;
      const gain = xpGain;
      const nextBest = nextStreak > bestStreak ? nextStreak : bestStreak;
      const nextSeen = wordsSeen + 1;
      const nextMastered = wordsMastered + 1;
      const nextXp = sessionXp + gain;
      // On n'enregistre la 1ʳᵉ tentative qu'au premier passage du mot dans la session.
      const nextFirstAttempt =
        entryId in firstAttempt ? firstAttempt : { ...firstAttempt, [entryId]: true };
      const nextPassResults = { ...passResults, [entryId]: true };

      setStreak(nextStreak);
      setBestStreak(nextBest);
      setWordsSeen(nextSeen);
      setWordsMastered(nextMastered);
      setSessionXp(nextXp);
      if (nextFirstAttempt !== firstAttempt) setFirstAttempt(nextFirstAttempt);
      setPassResults(nextPassResults);

      const nextQueue = markBatchKnown(batchQueue);
      setBatchQueue(nextQueue);
      if (isBatchQueueEmpty(nextQueue)) {
        handlePassEnd(missedInPass, {
          wordsSeen: nextSeen,
          wordsMastered: nextMastered,
          bestStreak: nextBest,
          sessionXp: nextXp,
          firstAttempt: nextFirstAttempt,
          passResults: nextPassResults,
        });
      }
    },
    [
      phase,
      batchQueue,
      streak,
      bestStreak,
      wordsSeen,
      wordsMastered,
      sessionXp,
      firstAttempt,
      missedInPass,
      passResults,
      handlePassEnd,
    ],
  );

  const markUnknown = useCallback(
    (xpPenalty: number) => {
      if (phase !== "playing" || isBatchQueueEmpty(batchQueue)) return;
      const entryId = currentBatchEntryId(batchQueue);
      if (!entryId) return;

      const nextSeen = wordsSeen + 1;
      const nextFirstAttempt =
        entryId in firstAttempt ? firstAttempt : { ...firstAttempt, [entryId]: false };
      const loss = xpPenalty;
      const nextXp = sessionXp - loss;

      setStreak(0);
      setWordsSeen(nextSeen);
      setSessionXp(nextXp);
      if (nextFirstAttempt !== firstAttempt) setFirstAttempt(nextFirstAttempt);
      const nextPassResults = { ...passResults, [entryId]: false };
      setPassResults(nextPassResults);
      const nextMissed = [...missedInPass, entryId];
      setMissedInPass(nextMissed);

      const nextQueue = markBatchUnknown(batchQueue);
      setBatchQueue(nextQueue);
      if (isBatchQueueEmpty(nextQueue)) {
        handlePassEnd(nextMissed, {
          wordsSeen: nextSeen,
          wordsMastered,
          bestStreak,
          sessionXp: nextXp,
          firstAttempt: nextFirstAttempt,
          passResults: nextPassResults,
        });
      }
    },
    [
      phase,
      batchQueue,
      wordsSeen,
      wordsMastered,
      bestStreak,
      sessionXp,
      firstAttempt,
      missedInPass,
      passResults,
      handlePassEnd,
    ],
  );

  /** Recommencer un pass sur les mots ratés du pass précédent. */
  const retryMissed = useCallback(() => {
    if (missedInPass.length === 0) return;
    const retryIds = missedInPass;
    setCurrentPassIds(retryIds);
    setMissedInPass([]);
    setPassResults({});
    setBatchQueue(initBatchQueue(retryIds));
    setStreak(0);
    setPhase("playing");
  }, [missedInPass]);

  /** Le joueur répond OUI à « 10 mots de plus ? » : on charge le set suivant. */
  const continueMoreWords = useCallback(() => {
    beginSetFromProgress(progress);
  }, [beginSetFromProgress, progress]);

  /** Rejoue le set qu'on vient de terminer (écran de fin de set). Annule l'avance persistée. */
  const restartCurrentSet = useCallback(() => {
    const ids = setBaseWordIds;
    if (ids.length === 0 || phase !== "continuePrompt") return;

    const snap = setStartSnapshotRef.current;
    setWordsSeen(snap.wordsSeen);
    setWordsMastered(snap.wordsMastered);
    setSessionXp(snap.sessionXp);
    setBestStreak(snap.bestStreak);
    setSetsCompleted(snap.setsCompleted);

    const lastSetResult = sessionSetResults[sessionSetResults.length - 1];
    if (listDataId) {
      setProgress((p) => {
        let next = retreatListProgress(p, listDataId, ids.length);
        if (lastSetResult) {
          next = retreatSetFirstAttemptStats(
            next,
            listDataId,
            lastSetResult.knownCount,
            lastSetResult.missedCount,
          );
        }
        return next;
      });
    }

    setFirstAttempt((fa) => {
      const next = { ...fa };
      for (const id of ids) delete next[id];
      return next;
    });
    setSessionSetResults((prev) => (prev.length > 0 ? prev.slice(0, -1) : prev));

    setCurrentPassIds([...ids]);
    setMissedInPass([]);
    setPassResults({});
    setBatchQueue(initBatchQueue(ids));
    setStreak(0);
    setPhase("playing");
  }, [setBaseWordIds, phase, listDataId, sessionSetResults]);

  const retryAllSessionMissed = useCallback(() => {
    startSessionMissedRetry(allMissedIdsFromSets(sessionSetResults));
  }, [sessionSetResults, startSessionMissedRetry]);

  /**
   * Sortie volontaire en cours de set (playing / passRecap) : persiste les mots déjà vus
   * du set en cours puis retourne true si une écriture a eu lieu.
   */
  const saveAndExitMidSet = useCallback((): boolean => {
    if (phase !== "playing" && phase !== "passRecap") return false;
    if (!listDataId || setBaseWordIds.length === 0) return false;
    const hasSeen = setBaseWordIds.some((id) => id in firstAttempt);
    if (!hasSeen) return false;
    setProgress((p) => persistPartialSetProgress(p, listDataId, setBaseWordIds, firstAttempt));
    return true;
  }, [phase, listDataId, setBaseWordIds, firstAttempt]);

  /** Le joueur répond NON : la progression est déjà persistée, on termine la session. */
  const endSession = useCallback(() => {
    const faValues = Object.values(firstAttempt);
    setSummary({
      wordsSeen,
      wordsMastered,
      bestStreak,
      sessionXp,
      setsCompleted,
      stoppedByUser: true,
      listFinished: false,
      firstAttemptSeen: faValues.length,
      firstAttemptKnown: faValues.filter(Boolean).length,
      setResults: sessionSetResults,
    });
    setPhase("summary");
  }, [wordsSeen, wordsMastered, bestStreak, sessionXp, setsCompleted, firstAttempt, sessionSetResults]);

  const resetListAndRestart = useCallback(() => {
    if (!listDataId) return;
    setProgress((prev) => resetListProgress(prev, listDataId));
    resetToTitle();
  }, [listDataId, resetToTitle]);

  const currentEntryId = phase === "playing" ? currentBatchEntryId(batchQueue) : undefined;
  const passSize = currentPassIds.length;
  const remainingInPass = batchQueue.activeIds.length;
  const passWordIndex = Math.max(0, passSize - remainingInPass);
  const currentSetSize = setBaseWordIds.length;
  const currentSetWordIndex =
    phase === "playing" && currentSetSize > 0
      ? liveWordIndexInSet(currentSetSize, currentPassIds.length, passWordIndex)
      : 0;

  const isPartialPass =
    phase === "playing" &&
    currentSetSize > 0 &&
    currentPassIds.length > 0 &&
    currentPassIds.length < currentSetSize;

  const displayWordIndex = isPartialPass ? passWordIndex + 1 : currentSetWordIndex + 1;
  const displayWordTotal = isPartialPass ? currentPassIds.length : currentSetSize || 1;

  const passRecapItems: SwipePassRecapItem[] = useMemo(
    () =>
      currentPassIds
        .filter((id) => passResults[id] === false)
        .map((id) => ({ entryId: id, known: false })),
    [currentPassIds, passResults],
  );

  /**
   * Compteurs « 1ʳᵉ tentative » restreints au set en cours (i.e. les SWIPE_SET_SIZE mots
   * actuellement joués). Utilisé par l'écran `continuePrompt` pour afficher la rétention
   * du set qui vient d'être terminé.
   */
  const currentSetFirstAttemptSeen = useMemo(
    () => setBaseWordIds.filter((id) => id in firstAttempt).length,
    [setBaseWordIds, firstAttempt],
  );
  const currentSetFirstAttemptKnown = useMemo(
    () => setBaseWordIds.filter((id) => firstAttempt[id] === true).length,
    [setBaseWordIds, firstAttempt],
  );

  /** Nombre total de mots jouables dans la liste (dénominateur de la barre globale). */
  const listTotalWords = playableCount;

  /**
   * Progression globale dans la liste : mots persistés + avancement live dans le set en cours
   * (1er pass ou retry des ratés, et récap avant retry).
   */
  const listProgressWords = useMemo(() => {
    if (listTotalWords <= 0) return 0;

    if (phase === "playing" && setBaseWordIds.length > 0) {
      const liveInSet = setBaseWordIds.filter((id) => id in firstAttempt).length;
      return Math.min(listTotalWords, wordsCompleted + liveInSet);
    }

    if (phase === "passRecap" && setBaseWordIds.length > 0) {
      const seenInPass = setBaseWordIds.filter((id) => id in passResults).length;
      return Math.min(listTotalWords, wordsCompleted + seenInPass);
    }

    return Math.min(listTotalWords, wordsCompleted);
  }, [
    listTotalWords,
    wordsCompleted,
    phase,
    setBaseWordIds,
    firstAttempt,
    passResults,
  ]);

  return {
    phase,
    progressReady,
    progressStatus,
    streak,
    bestStreak,
    sessionXp,
    wordsSeen,
    wordsMastered,
    setsCompleted,
    summary,
    currentEntryId,
    passRecapItems,
    passSize,
    passWordIndex,
    currentSetSize,
    currentSetWordIndex,
    displayWordIndex,
    displayWordTotal,
    remainingInPass,
    setIndex,
    setCount,
    playableCount,
    wordsCompleted,
    listTotalWords,
    listProgressWords,
    upcomingSetIds,
    setSize: SWIPE_SET_SIZE,
    currentSetFirstAttemptKnown,
    currentSetFirstAttemptSeen,
    sessionSetResults,
    retryAllSessionMissed,
    startFromTitle,
    beginUnknownSwipe,
    beginKnownSwipe,
    markKnown,
    markUnknown,
    retryMissed,
    continueMoreWords,
    restartCurrentSet,
    endSession,
    saveAndExitMidSet,
    replayAll: () => resetToTitle({ resetPersistedProgress: true }),
    resetListAndRestart,
  };
}
