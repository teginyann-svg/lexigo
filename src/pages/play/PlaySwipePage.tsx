import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { App, Button, Card, Flex, Typography } from "antd";
import { LogoutOutlined, ReloadOutlined } from "@ant-design/icons";
import type { VocabEntry } from "../../api/types";
import {
  PlayMissingListIdCard,
  PlayPageShell,
  PlayPrimaryButton,
  PlayVocabLoadState,
} from "./playShared";
import { useChildSession } from "../../auth/ChildSessionContext";
import { usePlayVocabList } from "./usePlayVocabList";
import { resampleRecapBeforeReplay } from "../user/recapTest";
import { SwipeCard, type SwipeCardHandle } from "./swipe/SwipeCard";
import { SwipeHudStatsRow, type SwipeHudProps } from "./swipe/SwipeHud";
import { SwipeBrainState } from "./swipe/SwipeBrainState";
import { SwipeCompletionBar } from "./swipe/SwipeCompletionBar";
import { SwipeKnownCelebration } from "./swipe/SwipeKnownCelebration";
import { SwipeKnownReply } from "./swipe/SwipeKnownReply";
import { SwipeListFinished } from "./swipe/SwipeListFinished";
import { SwipePassRecap } from "./swipe/SwipePassRecap";
import { SwipeResults } from "./swipe/SwipeResults";
import { SwipeSetIntermediaryResults } from "./swipe/SwipeSetIntermediaryResults";
import { PlaySwipeExitButton } from "./swipe/PlaySwipeExitButton";
import { SwipeUnknownReveal } from "./swipe/SwipeUnknownReveal";
import { SwipeUnknownAnswer } from "./swipe/SwipeUnknownAnswer";
import { useSwipeSession } from "./swipe/useSwipeSession";
import { usePlayExitPath } from "./usePlayExitPath";
import { SWIPE_LOGO_IMG, SWIPE_LIGHTNING_IMG, SWIPE_STAR_IMG } from "./swipe/swipeAssets";
import { pctOrZero } from "./swipe/swipeMetrics";
import { filterEntriesForPlayTrack } from "../../play/playTrackFilter";
import { usePlayTrack } from "../../hooks/usePlayTrack";
import { PLAY_CARD_MODE_CLASS } from "./playModes";

function entryWord(entry: VocabEntry | undefined, askSide: "source" | "translation"): string {
  if (!entry) return "";
  return askSide === "translation"
    ? String(entry.translation ?? "").trim()
    : String(entry.source ?? "").trim();
}

export function PlaySwipePage() {
  const { id } = useParams<{ id: string }>();
  const listId = useMemo(() => id ?? "", [id]);
  const navigate = useNavigate();
  const exitPath = usePlayExitPath();
  const { modal, message } = App.useApp();
  const { session: childSession } = useChildSession();
  const { data, loadError, reload } = usePlayVocabList(listId);
  const [askSide, setAskSide] = useState<"source" | "translation">("source");

  const playTrack = usePlayTrack();
  const entries = useMemo(
    () => filterEntriesForPlayTrack(data?.entries ?? [], data?.tracks, playTrack),
    [data?.entries, data?.tracks, playTrack],
  );
  const entryById = useMemo(() => new Map(entries.map((e) => [e.id, e])), [entries]);

  const {
    phase,
    progressReady,
    progressStatus,
    streak,
    sessionXp,
    summary,
    currentEntryId,
    passRecapItems,
    currentSetSize,
    currentSetWordIndex,
    displayWordIndex,
    displayWordTotal,
    setsCompleted,
    setIndex,
    setCount,
    playableCount,
    wordsCompleted,
    listTotalWords,
    listProgressWords,
    upcomingSetIds,
    setSize,
    currentSetFirstAttemptKnown,
    currentSetFirstAttemptSeen,
    startFromTitle,
    beginUnknownSwipe,
    beginKnownSwipe,
    markKnown,
    markUnknown,
    retryMissed,
    continueMoreWords,
    restartCurrentSet,
    retryAllSessionMissed,
    endSession,
    saveAndExitMidSet,
    replayAll,
    resetListAndRestart,
  } = useSwipeSession({
    listDataId: data?.id,
    dataPresent: Boolean(data),
    entries,
    childSessionToken: childSession?.childSessionToken,
  });

  const handleReplayAll = useCallback(() => {
    resampleRecapBeforeReplay(listId, reload);
    replayAll();
  }, [listId, reload, replayAll]);

  const leaveGame = useCallback(() => {
    message.success("Progression sauvegardée");
    navigate(exitPath);
  }, [exitPath, message, navigate]);

  const confirmLeaveGame = useCallback(
    (onConfirm: () => void) => {
      modal.confirm({
        title: "Quitter la partie ?",
        content: "Ta progression sera sauvegardée.",
        okText: "Quitter",
        cancelText: "Continuer",
        onOk: onConfirm,
      });
    },
    [modal],
  );

  const handleExitDuringPlay = useCallback(() => {
    confirmLeaveGame(() => {
      saveAndExitMidSet();
      leaveGame();
    });
  }, [confirmLeaveGame, leaveGame, saveAndExitMidSet]);

  const handleStopAfterSet = useCallback(() => {
    confirmLeaveGame(leaveGame);
  }, [confirmLeaveGame, leaveGame]);

  const handleResetListAndRestart = useCallback(() => {
    resampleRecapBeforeReplay(listId, reload);
    resetListAndRestart();
  }, [listId, reload, resetListAndRestart]);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const ask = p.get("ask");
    if (ask === "translation" || ask === "source") setAskSide(ask);
  }, []);

  const [knownStep, setKnownStep] = useState<"none" | "celebrate" | "reply">("none");
  const [unknownStep, setUnknownStep] = useState<"none" | "reveal" | "answer">("none");
  const [unknownXpPenalty, setUnknownXpPenalty] = useState(100);
  const [knownXpGain, setKnownXpGain] = useState(100);
  const [resultsRevealed, setResultsRevealed] = useState(false);

  useEffect(() => {
    setKnownStep("none");
    setUnknownStep("none");
  }, [phase, currentEntryId]);

  useEffect(() => {
    if (phase !== "summary") setResultsRevealed(false);
  }, [phase]);

  const handleSwipeKnown = useCallback(() => {
    setUnknownStep("none");
    setKnownXpGain(beginKnownSwipe());
    setKnownStep("celebrate");
  }, [beginKnownSwipe]);

  const handleAdvanceFromCelebration = useCallback(() => {
    setKnownStep("reply");
  }, []);

  const handleAdvanceFromKnownReply = useCallback(() => {
    setKnownStep("none");
    markKnown(knownXpGain);
  }, [markKnown, knownXpGain]);

  const handleSwipeUnknown = useCallback(() => {
    setUnknownXpPenalty(beginUnknownSwipe());
    setUnknownStep("reveal");
  }, [beginUnknownSwipe]);

  const handleAdvanceFromUnknownReveal = useCallback(() => {
    setUnknownStep("answer");
  }, []);

  const handleAdvanceFromUnknownAnswer = useCallback(() => {
    setUnknownStep("none");
    markUnknown(unknownXpPenalty);
  }, [markUnknown, unknownXpPenalty]);

  useEffect(() => {
    if (phase !== "playing" || !currentEntryId || knownStep !== "none" || unknownStep !== "none")
      return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        swipeCardRef.current?.triggerKnown();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        swipeCardRef.current?.triggerUnknown();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, currentEntryId, knownStep, unknownStep]);

  const homePath = exitPath;
  const currentEntry = currentEntryId ? entryById.get(currentEntryId) : undefined;
  const currentWord = entryWord(currentEntry, askSide);
  const currentAnswer = entryWord(
    currentEntry,
    askSide === "source" ? "translation" : "source",
  );
  const listFinished = playableCount > 0 && wordsCompleted >= playableCount;
  const noMoreWordsToStart = !listFinished && upcomingSetIds.length === 0;
  const swipeCardRef = useRef<SwipeCardHandle>(null);

  if (!listId) {
    return (
      <PlayPageShell>
        <PlayMissingListIdCard />
      </PlayPageShell>
    );
  }

  if (loadError) {
    return (
      <PlayPageShell>
        <PlayVocabLoadState listId={listId} loadError={loadError} onRetry={reload} />
      </PlayPageShell>
    );
  }

  if (!data) {
    return (
      <PlayPageShell>
        <PlayVocabLoadState listId={listId} loadError={null} onRetry={reload} />
      </PlayPageShell>
    );
  }

  if (!progressReady) {
    if (progressStatus.kind === "forbidden") {
      return (
        <PlayPageShell>
          <Card className="lexigo-card" style={{ maxWidth: 480, margin: "0 auto", borderRadius: 10 }}>
            <Typography.Title level={4} style={{ marginTop: 0 }}>
              Accès suspendu
            </Typography.Title>
            <Typography.Paragraph type="secondary">
              L&apos;essai gratuit est terminé. Un parent doit activer l&apos;abonnement pour continuer
              à réviser.
            </Typography.Paragraph>
            <Link to={exitPath}>
              <Button type="primary">Retour</Button>
            </Link>
          </Card>
        </PlayPageShell>
      );
    }
    return (
      <PlayPageShell>
        <PlayVocabLoadState listId={listId} loadError={null} onRetry={reload} />
      </PlayPageShell>
    );
  }

  const cardClass = `${PLAY_CARD_MODE_CLASS.swipe} lexigo-play-card--${phase}`;
  const remainingInList = Math.max(0, playableCount - wordsCompleted);
  const upcomingSetSize = Math.min(setSize, remainingInList);
  const setRetentionPct = pctOrZero(currentSetFirstAttemptKnown, currentSetFirstAttemptSeen);
  const listWideSummary = Boolean(summary?.listFinished);
  const summaryListMissed =
    summary?.firstAttemptMissed ??
    Math.max(0, (summary?.firstAttemptSeen ?? 0) - (summary?.firstAttemptKnown ?? 0));
  const summaryRetentionPct = summary
    ? listWideSummary
      ? pctOrZero(summary.firstAttemptKnown, playableCount)
      : pctOrZero(summary.firstAttemptKnown, summary.firstAttemptSeen)
    : 0;
  const isSummaryRevealed = phase === "summary" && Boolean(summary) && resultsRevealed;
  const shellModifier = isSummaryRevealed ? " lexigo-play-swipe-shell--summary-revealed" : "";

  const showGlobalProgress = playableCount > 0;

  const swipeHudStatsProps: SwipeHudProps = {
    setIndex,
    setCount,
    progressWords: listProgressWords,
    playableCount,
    ...(phase === "continuePrompt" || isSummaryRevealed
      ? { completedSetCount: setsCompleted }
      : {}),
  };

  return (
    <PlayPageShell>
      <div className={`lexigo-play-swipe-shell lexigo-play-swipe-shell--${phase}${shellModifier}`}>
        {showGlobalProgress && !isSummaryRevealed && phase !== "continuePrompt" ? (
          <div className="lexigo-play-swipe-global-progress">
            <div className="lexigo-play-swipe-global-progress-meta">
              <SwipeHudStatsRow {...swipeHudStatsProps} />
            </div>
            <SwipeCompletionBar
              progressWords={listProgressWords}
              totalWords={listTotalWords}
            />
          </div>
        ) : null}
        {phase === "title" ? (
          listFinished ? (
            <Card className={`lexigo-card lexigo-play-card ${cardClass}`}>
              <SwipeListFinished
                totalWords={playableCount}
                homePath={homePath}
                onRetest={handleResetListAndRestart}
              />
            </Card>
          ) : (
            <>
              <Card className={`lexigo-card lexigo-play-card ${cardClass}`}>
                <div className="lexigo-play-swipe-title">
                  <img
                    src={SWIPE_LOGO_IMG}
                    alt="Swipe"
                    className="lexigo-play-swipe-logo lexigo-play-swipe-logo--title"
                  />
                  <div className="lexigo-play-swipe-title-text">
                    <h2 className="lexigo-play-swipe-title-heading">Comment jouer ?</h2>
                    <p className="lexigo-play-swipe-title-paragraph">
                      Glisse <strong>à droite</strong> si tu connais la traduction du mot,{" "}
                      <strong>à gauche</strong> si tu ne la connais pas.
                    </p>
                  </div>
                </div>
              </Card>
              <div className="lexigo-play-swipe-title-actions">
                {noMoreWordsToStart ? (
                  <p className="lexigo-play-swipe-title-note">
                    Aucun mot disponible pour le moment.
                  </p>
                ) : null}
                <PlayPrimaryButton
                  size="large"
                  autoFocus
                  disabled={noMoreWordsToStart}
                  onClick={startFromTitle}
                >
                  Commencer
                </PlayPrimaryButton>
              </div>
            </>
          )
        ) : isSummaryRevealed ? (
          <div className="lexigo-play-swipe-summary-layout">
            {showGlobalProgress ? (
              <div className="lexigo-play-swipe-global-progress lexigo-play-swipe-global-progress--summary">
                <div className="lexigo-play-swipe-global-progress-meta">
                  <SwipeHudStatsRow {...swipeHudStatsProps} />
                </div>
                <SwipeCompletionBar
                  progressWords={listProgressWords}
                  totalWords={listTotalWords}
                />
              </div>
            ) : null}
            <Card className={`lexigo-card lexigo-play-card ${cardClass}`}>
              <div className="lexigo-play-swipe-summary">
                <SwipeResults
                  knownCount={
                    listWideSummary ? summary!.firstAttemptKnown : summary!.wordsMastered
                  }
                  unknownCount={
                    listWideSummary
                      ? summaryListMissed
                      : Math.max(0, summary!.wordsSeen - summary!.wordsMastered)
                  }
                  brainsKnownCount={listWideSummary ? playableCount : wordsCompleted}
                  brainsUnknownCount={listWideSummary ? summaryListMissed : undefined}
                  streak={summary!.bestStreak}
                  xp={summary!.sessionXp}
                  firstAttemptSeen={
                    listWideSummary ? playableCount : summary!.firstAttemptSeen
                  }
                  firstAttemptKnown={summary!.firstAttemptKnown}
                />
                {summary!.setResults.reduce((n, s) => n + s.missedCount, 0) > 0 ? (
                  <Button
                    type="primary"
                    block
                    className="lexigo-play-swipe-retry-missed-btn"
                    onClick={retryAllSessionMissed}
                  >
                    Refaire tous les mots manqués
                  </Button>
                ) : null}
                <Flex gap={12} wrap justify="center" className="lexigo-play-swipe-summary-actions">
                  <PlayPrimaryButton autoFocus icon={<ReloadOutlined />} onClick={handleReplayAll}>
                    Tout recommencer
                  </PlayPrimaryButton>
                  <Link to={homePath}>
                    <Button icon={<LogoutOutlined />}>Sortir</Button>
                  </Link>
                </Flex>
              </div>
            </Card>
            <SwipeBrainState precisionPct={summaryRetentionPct} />
          </div>
        ) : phase === "continuePrompt" ? (
          <div className="lexigo-play-swipe-summary-layout lexigo-play-swipe-intermediary-layout">
            {showGlobalProgress ? (
              <div className="lexigo-play-swipe-global-progress lexigo-play-swipe-global-progress--summary">
                <div className="lexigo-play-swipe-global-progress-meta">
                  <SwipeHudStatsRow {...swipeHudStatsProps} />
                </div>
                <SwipeCompletionBar
                  progressWords={listProgressWords}
                  totalWords={listTotalWords}
                />
              </div>
            ) : null}
            <Card className={`lexigo-card lexigo-play-card ${cardClass}`}>
              <SwipeSetIntermediaryResults
                setWordCount={currentSetSize}
                firstAttemptKnown={currentSetFirstAttemptKnown}
                firstAttemptSeen={currentSetFirstAttemptSeen}
                upcomingSetSize={upcomingSetSize}
                onContinue={continueMoreWords}
                onRestartSet={restartCurrentSet}
                onEndSession={endSession}
                onQuit={handleStopAfterSet}
              />
            </Card>
            <SwipeBrainState precisionPct={setRetentionPct} />
          </div>
        ) : (
          <>
          <Card className={`lexigo-card lexigo-play-card ${cardClass}`}>

          {phase === "playing" ? (
            <div
              className={`lexigo-play-swipe-playing${
                unknownStep === "answer" || knownStep === "reply"
                  ? " lexigo-play-swipe-playing--answer"
                  : ""
              }`}
            >
              {unknownStep !== "answer" && knownStep !== "reply" ? (
                <>
                  <img
                    src={SWIPE_LOGO_IMG}
                    alt="Swipe"
                    className="lexigo-play-swipe-logo lexigo-play-swipe-logo--playing"
                  />
                  <div className="lexigo-play-swipe-streaks-completion">
                    <div className="lexigo-play-swipe-hud-strip" role="status">
                      <span className="lexigo-play-swipe-hud-strip-item">
                        <img
                          src={SWIPE_LIGHTNING_IMG}
                          alt=""
                          className="lexigo-play-swipe-hud-strip-icon"
                          aria-hidden
                        />
                        <span>Streaks (set) : {streak}</span>
                      </span>
                      <span className="lexigo-play-swipe-hud-strip-item">
                        <img
                          src={SWIPE_STAR_IMG}
                          alt=""
                          className="lexigo-play-swipe-hud-strip-icon"
                          aria-hidden
                        />
                        <span
                          className={
                            sessionXp < 0 ? "lexigo-play-swipe-hud-xp lexigo-play-swipe-hud-xp--negative" : "lexigo-play-swipe-hud-xp"
                          }
                        >
                          XP : {sessionXp}
                        </span>
                      </span>
                    </div>
                  </div>
                </>
              ) : null}
              <div className="lexigo-play-swipe-word-section">
                {knownStep === "celebrate" ? (
                  <SwipeKnownCelebration
                    onAdvance={handleAdvanceFromCelebration}
                    xpGain={knownXpGain}
                  />
                ) : knownStep === "reply" ? (
                  <SwipeKnownReply
                    word={currentWord}
                    answer={currentAnswer}
                    onAdvance={handleAdvanceFromKnownReply}
                  />
                ) : unknownStep === "reveal" ? (
                  <SwipeUnknownReveal
                    onAdvance={handleAdvanceFromUnknownReveal}
                    penalty={unknownXpPenalty}
                  />
                ) : unknownStep === "answer" ? (
                  <SwipeUnknownAnswer
                    word={currentWord}
                    answer={currentAnswer}
                    onAdvance={handleAdvanceFromUnknownAnswer}
                  />
                ) : (
                  <SwipeCard
                    ref={swipeCardRef}
                    word={currentWord || "…"}
                    onKnown={handleSwipeKnown}
                    onUnknown={handleSwipeUnknown}
                    disabled={!currentEntryId}
                  />
                )}
                {unknownStep !== "answer" && knownStep !== "reply" ? (
                  <p className="lexigo-play-swipe-word-counter">
                    {displayWordIndex}/{displayWordTotal}{" "}
                    <span className="lexigo-play-swipe-word-counter-set">dans ce set</span>
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          {phase === "passRecap" ? (
            <SwipePassRecap
              items={passRecapItems}
              entryById={entryById}
              onRetry={retryMissed}
            />
          ) : null}

          {phase === "summary" && summary ? (
            !resultsRevealed ? (
              <div className="lexigo-play-swipe-results-gate">
                <img
                  src={SWIPE_LOGO_IMG}
                  alt="Swipe"
                  className="lexigo-play-swipe-logo lexigo-play-swipe-logo--summary"
                />
                <Typography.Title
                  level={3}
                  style={{
                    margin: 0,
                    textAlign: "center",
                    fontFamily: "\"Inter\", system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
                    color: "#323338",
                  }}
                >
                  {summary.listFinished
                    ? "Vocabulaire terminé !"
                    : summary.stoppedByUser
                      ? "Progression sauvegardée"
                      : "Partie terminée"}
                </Typography.Title>
                <PlayPrimaryButton
                  size="large"
                  autoFocus
                  onClick={() => setResultsRevealed(true)}
                >
                  Voir les résultats
                </PlayPrimaryButton>
              </div>
            ) : null
          ) : null}
          </Card>
          {phase === "playing" || phase === "passRecap" ? (
            <div className="lexigo-play-swipe-exit-footer">
              <PlaySwipeExitButton onClick={handleExitDuringPlay} />
            </div>
          ) : null}
          </>
        )}
      </div>
    </PlayPageShell>
  );
}
