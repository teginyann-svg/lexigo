import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Alert, Button, Card, Spin, Typography } from "antd";
import { FuseeVoyageStage } from "./FuseeVoyageStage";
import { getFuseeLevel, isValidFuseeLevelId } from "../../math/fusee/fuseeLevels";
import { isFuseeLevelInCourse } from "../../math/multiplicationCourse";
import { emptyFuseeProgress } from "../../math/fusee/fuseeGame";
import { useFuseeProgressLoader, useFuseeSession } from "../../math/fusee/useFuseeSession";
import type { FuseeProgressPayload } from "../../math/fusee/fuseeTypes";
import { FUSEE_MAX_LEVEL_ID } from "../../math/fusee/fuseeTypes";
import { isInAsteroidField } from "../../math/fusee/fuseeAltitude";
import { buildFuseeMissionEvaluation } from "../../math/fusee/fuseeEvaluation";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { PARENT_LOGIN_PATH, USER_HOME_PATH } from "../../routes/appPaths";
import { usePlayAccess } from "../../hooks/usePlayAccess";
import { PlayPaywallScreen } from "../play/PlayPaywallScreen";
import { getGameCategoryLabel, MULTIPLICATION_TOPIC, SPACE_QUEST_GAME } from "../../gameCatalog";
import { SpaceQuestHomeHero } from "../user/SpaceQuestHomeHero";

function spaceQuestHomeBadge(): string {
  return ["Math", MULTIPLICATION_TOPIC.label, getGameCategoryLabel(SPACE_QUEST_GAME.category)].join(
    " • ",
  );
}

function parseLevelId(raw: string | null): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1 || n > FUSEE_MAX_LEVEL_ID) return 1;
  return Math.floor(n);
}

function parseAnnee(raw: string | null): string {
  const trimmed = raw?.trim();
  return trimmed && /^\d+$/.test(trimmed) ? trimmed : "9";
}

type GameInnerProps = {
  levelId: number;
  annee: string;
  session: ReturnType<typeof useParentAuth>["session"];
  initialProgress: FuseeProgressPayload | null;
};

function FuseeGameInner({ levelId, annee, session, initialProgress }: GameInnerProps) {
  const navigate = useNavigate();
  const level = getFuseeLevel(levelId)!;

  const { state, answer, continueAfterFeedback, restart } = useFuseeSession({
    levelId,
    annee,
    session,
    initialProgress,
  });

  const routePct = Math.min(100, Math.round((state.distance / state.targetDistance) * 100));
  const remaining = Math.max(0, state.targetDistance - state.distance);
  const routeFillPct = Math.min(100, Math.round((state.distance / state.targetDistance) * 100));
  const inBelt = isInAsteroidField(state.altitude);
  const isPlaying = state.phase === "playing" || state.phase === "feedback";
  const shake = state.lastFeedback && !state.lastFeedback.correct && state.phase === "feedback";
  const advance = state.lastFeedback?.correct && state.phase === "playing";
  const descend = state.lastFeedback && !state.lastFeedback.correct && state.phase === "feedback";

  const missionEval =
    state.phase === "won" || state.phase === "lost"
      ? buildFuseeMissionEvaluation(
          state.phase,
          level,
          state.distance,
          state.score,
          state.energy,
          state.errors,
        )
      : null;

  function backToCatalog() {
    const params = new URLSearchParams({
      annee,
      groupe: "math-sciences",
      matiere: "mathematiques",
      subject: "Mathématiques",
      view: "fusee",
    });
    navigate({ pathname: USER_HOME_PATH, search: `?${params.toString()}` });
  }

  return (
    <>
      {!session ? (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16, borderRadius: 8 }}
          message={
            <>
              Connecte-toi pour sauvegarder ta progression.{" "}
              <Link to={PARENT_LOGIN_PATH}>Connexion parent</Link>
            </>
          }
        />
      ) : null}

      <Card className="lexigo-fusee-card" bordered={false}>
        <div className="lexigo-fusee-dashboard">
          <header className="lexigo-fusee-dashboard-hud">
            <div className="lexigo-fusee-dash-metric">
              <span className="lexigo-fusee-dash-label">Distance restante</span>
              <span className="lexigo-fusee-dash-value">
                {remaining}
                <span className="lexigo-fusee-dash-unit"> u</span>
                <span className="lexigo-fusee-dash-sub-inline">
                  · Cible {level.destinationLabel}
                </span>
              </span>
            </div>
            <div className="lexigo-fusee-dash-metric lexigo-fusee-dash-metric--score">
              <span className="lexigo-fusee-dash-label">Score mission</span>
              <span className="lexigo-fusee-dash-value">{state.score}</span>
            </div>
            <div className="lexigo-fusee-dash-route">
              <div className="lexigo-fusee-dash-route-head">
                <span className="lexigo-fusee-dash-label">Trajectoire</span>
                <span className="lexigo-fusee-dash-route-pct">{routeFillPct} %</span>
              </div>
              <div className="lexigo-fusee-dash-progress" role="progressbar" aria-valuenow={routeFillPct} aria-valuemin={0} aria-valuemax={100}>
                <div className="lexigo-fusee-dash-progress-fill" style={{ width: `${routeFillPct}%` }} />
              </div>
            </div>
          </header>

          <section className="lexigo-fusee-dashboard-viewport" aria-label="Visualisation du voyage">
            <FuseeVoyageStage
              decorTheme={level.decorTheme}
              destinationLabel={level.destinationLabel}
              destinationPlanet={level.destinationPlanet}
              routePct={state.phase === "won" ? 100 : routePct}
              altitude={state.altitude}
              isPlaying={isPlaying}
              advance={Boolean(advance)}
              descend={Boolean(descend)}
              shake={Boolean(shake)}
              energy={state.energy}
              viewportTitle={
                state.phase === "won"
                  ? `${level.destinationLabel} atteinte !`
                  : state.phase === "lost"
                    ? "Énergie épuisée"
                    : null
              }
              viewportTitleTone={state.phase === "lost" ? "lost" : "won"}
            />
          </section>

          {state.phase === "won" ? (
            <section className="lexigo-fusee-dashboard-panel lexigo-fusee-dashboard-panel--report lexigo-fusee-dashboard-panel--won">
              {missionEval ? (
                <div className="lexigo-fusee-end-eval">
                  <span className="lexigo-fusee-dash-label">Rapport de mission</span>
                  <Typography.Text strong className="lexigo-fusee-dash-report-headline">
                    {missionEval.headline}
                  </Typography.Text>
                  <Typography.Text className="lexigo-fusee-end-eval-lines">
                    {missionEval.lines.map((line, i) => (
                      <span key={i}>
                        {i > 0 ? <br /> : null}
                        {line}
                      </span>
                    ))}
                  </Typography.Text>
                </div>
              ) : null}
              <div className="lexigo-fusee-dashboard-actions">
                <Button type="primary" onClick={restart}>
                  Rejouer
                </Button>
                <Button className="lexigo-fusee-dash-btn-secondary" onClick={backToCatalog}>
                  Choisir une mission
                </Button>
              </div>
            </section>
          ) : null}

          {state.phase === "lost" ? (
            <section className="lexigo-fusee-dashboard-panel lexigo-fusee-dashboard-panel--report lexigo-fusee-dashboard-panel--lost">
              {missionEval ? (
                <div className="lexigo-fusee-end-eval">
                  <span className="lexigo-fusee-dash-label">Rapport de mission</span>
                  <Typography.Text strong className="lexigo-fusee-dash-report-headline">
                    {missionEval.headline}
                  </Typography.Text>
                  <Typography.Text className="lexigo-fusee-end-eval-lines">
                    {inBelt ? (
                      <>
                        Le vaisseau est tombé dans le champ d&apos;astéroïdes : trop de dégâts.
                        <br />
                      </>
                    ) : null}
                    {missionEval.lines.map((line, i) => (
                      <span key={i}>
                        {i > 0 ? <br /> : null}
                        {line}
                      </span>
                    ))}
                  </Typography.Text>
                </div>
              ) : null}
              <div className="lexigo-fusee-dashboard-actions">
                <Button type="primary" onClick={restart}>
                  Recommencer
                </Button>
                <Button className="lexigo-fusee-dash-btn-secondary" onClick={backToCatalog}>
                  Choisir une mission
                </Button>
              </div>
            </section>
          ) : null}

          {(state.phase === "playing" || state.phase === "feedback") && (
            <section className="lexigo-fusee-dashboard-panel lexigo-fusee-dashboard-panel--controls">
              <span className="lexigo-fusee-dash-label">Console de calcul</span>
              <Typography.Title level={4} className="lexigo-fusee-question">
                {state.question.a} × {state.question.b} = ?
              </Typography.Title>

              {state.phase === "feedback" && state.lastFeedback && !state.lastFeedback.correct ? (
                <Alert
                  className="lexigo-fusee-dash-alert"
                  type="warning"
                  showIcon
                  message={`Réponse correcte : ${state.lastFeedback.correctAnswer}`}
                />
              ) : null}

              <div className="lexigo-fusee-choices">
                {state.choices.map((value) => (
                  <Button
                    key={value}
                    size="large"
                    className="lexigo-fusee-choice-btn"
                    disabled={state.phase === "feedback"}
                    onClick={() => answer(value)}
                  >
                    {value}
                  </Button>
                ))}
              </div>

              {state.phase === "feedback" ? (
                <Button type="primary" block className="lexigo-fusee-dash-continue" onClick={continueAfterFeedback}>
                  Continuer
                </Button>
              ) : null}
            </section>
          )}
        </div>
      </Card>

      <Typography.Text type="secondary" className="lexigo-fusee-level-label">
        {level.title} · {level.subtitle}
      </Typography.Text>
    </>
  );
}

export function FuseeMultiplicationPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { session } = useParentAuth();
  const { loading: accessLoading, canPlay } = usePlayAccess();
  const levelId = parseLevelId(searchParams.get("niveau"));
  const annee = parseAnnee(searchParams.get("annee"));
  const play = searchParams.get("play") === "1";
  const level = getFuseeLevel(levelId);
  const { progress } = useFuseeProgressLoader(annee, session);

  function startMission() {
    const params = new URLSearchParams(searchParams);
    params.set("play", "1");
    navigate({ pathname: "/math/fusee", search: params.toString() });
  }

  if (!level || !isValidFuseeLevelId(levelId)) {
    return (
      <div className="lexigo-fusee-page">
        <Alert type="error" message="Mission inconnue" />
      </div>
    );
  }

  if (!isFuseeLevelInCourse(annee, levelId)) {
    return (
      <div className="lexigo-fusee-page">
        <Alert
          type="info"
          showIcon
          style={{ borderRadius: 8, maxWidth: 520 }}
          message={`La mission ${levelId} n'est pas dans ton parcours`}
          description="Choisis une mission proposée dans le catalogue Space Quest pour ta classe."
        />
      </div>
    );
  }

  if (play && session && accessLoading) {
    return (
      <div className="lexigo-fusee-page lexigo-fusee-page--loading">
        <Spin size="large" />
      </div>
    );
  }

  if (play && session && !canPlay) {
    return (
      <div className="lexigo-fusee-page">
        <PlayPaywallScreen variant="parent" />
      </div>
    );
  }

  if (!play) {
    return (
      <div className="lexigo-fusee-page lexigo-fusee-page--landing">
        <SpaceQuestHomeHero
          badge={spaceQuestHomeBadge()}
          missionLabel={`${level.title} · Destination ${level.destinationLabel}`}
          onStart={startMission}
        />
      </div>
    );
  }

  return (
    <div className="lexigo-fusee-page">
      <FuseeGameInner
        key={`${levelId}-${annee}`}
        levelId={levelId}
        annee={annee}
        session={session}
        initialProgress={progress ?? emptyFuseeProgress()}
      />
    </div>
  );
}
