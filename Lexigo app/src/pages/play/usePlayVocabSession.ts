import { useCallback, useEffect, useMemo, useState } from "react";

export type PlayVocabSessionPhase = "title" | "playing" | "summary";

export type PlayVocabSessionEntry = { id: string };

/**
 * État de session partagé entre Flashcards et Défi : ordre, index, score, retour écran titre, etc.
 * @param resetSessionUi — à stabiliser avec `useCallback` ; remet l’UI spécifique au mode (réponse masquée, champ Défi…).
 */
export function usePlayVocabSession(options: {
  listDataId: string | undefined;
  dataPresent: boolean;
  entries: readonly PlayVocabSessionEntry[];
  resetSessionUi: () => void;
}) {
  const { listDataId, dataPresent, entries, resetSessionUi } = options;

  const entryIdsKey = useMemo(() => entries.map((e) => e.id).join("\0"), [entries]);

  const [order, setOrder] = useState<number[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [points, setPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [phase, setPhase] = useState<PlayVocabSessionPhase>("title");
  const [titleBootOrder, setTitleBootOrder] = useState<number[] | null>(null);
  const [scoreAnimKey, setScoreAnimKey] = useState(0);
  const [streakAnimKey, setStreakAnimKey] = useState(0);
  /** Entrées répondues correctement au moins une fois sur cette visite (cumul, y compris après « Refaire les erreurs »). */
  const [masteredEntryIds, setMasteredEntryIds] = useState(() => new Set<string>());

  const registerMasteredEntryId = useCallback((entryId: string | undefined) => {
    if (!entryId) return;
    setMasteredEntryIds((prev) => {
      if (prev.has(entryId)) return prev;
      const next = new Set(prev);
      next.add(entryId);
      return next;
    });
  }, []);

  const startSession = useCallback(
    (orderToPlay: number[]) => {
      resetSessionUi();
      setOrder(orderToPlay);
      setIdx(0);
      setScore(0);
      setPoints(0);
      setStreak(0);
      setBestStreak(0);
      setMistakes([]);
      setPhase("playing");
    },
    [resetSessionUi],
  );

  /** `nextBootOrder` : indices « refaire les erreurs » ; `null` = partie complète au prochain Commencer. */
  const goToTitleScreen = useCallback(
    (nextBootOrder: number[] | null = null) => {
      setTitleBootOrder(nextBootOrder);
      setPhase("title");
      setOrder([]);
      setIdx(0);
      resetSessionUi();
      setScore(0);
      setPoints(0);
      setStreak(0);
      setBestStreak(0);
      setMistakes([]);
      setMasteredEntryIds(new Set());
    },
    [resetSessionUi],
  );

  const startFromTitle = useCallback(() => {
    if (entries.length === 0) return;
    const orderToPlay =
      titleBootOrder && titleBootOrder.length > 0
        ? titleBootOrder
        : Array.from({ length: entries.length }, (_, i) => i);
    setTitleBootOrder(null);
    startSession(orderToPlay);
  }, [entries.length, titleBootOrder, startSession]);

  useEffect(() => {
    if (!dataPresent) return;
    goToTitleScreen(null);
    if (entries.length === 0) {
      setOrder([]);
    }
  }, [listDataId, entryIdsKey, dataPresent, goToTitleScreen]);

  const replayAll = useCallback(() => {
    if (entries.length === 0) return;
    goToTitleScreen(null);
  }, [entries.length, goToTitleScreen]);

  const replayMistakes = useCallback(() => {
    if (mistakes.length === 0) return;
    const setIds = new Set(mistakes);
    const indices = entries
      .map((e, i) => (setIds.has(e.id) ? i : -1))
      .filter((i) => i >= 0);
    if (indices.length === 0) return;
    setTitleBootOrder(null);
    startSession(indices);
  }, [mistakes, entries, startSession]);

  const totalCards = order.length || entries.length;
  const masteredEntryCount = masteredEntryIds.size;

  return {
    order,
    idx,
    setIdx,
    score,
    setScore,
    points,
    setPoints,
    streak,
    setStreak,
    bestStreak,
    setBestStreak,
    mistakes,
    setMistakes,
    phase,
    setPhase,
    titleBootOrder,
    scoreAnimKey,
    setScoreAnimKey,
    streakAnimKey,
    setStreakAnimKey,
    startSession,
    goToTitleScreen,
    startFromTitle,
    replayAll,
    replayMistakes,
    totalCards,
    registerMasteredEntryId,
    masteredEntryCount,
  };
}
