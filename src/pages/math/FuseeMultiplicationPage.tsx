import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Alert, Button, Card, Progress, Space, Spin, Typography } from "antd";
import { getFuseeLevel } from "../../math/fusee/fuseeLevels";
import { useFuseeProgressLoader, useFuseeSession } from "../../math/fusee/useFuseeSession";
import type { FuseeProgressPayload } from "../../math/fusee/fuseeTypes";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { PARENT_LOGIN_PATH, USER_HOME_PATH } from "../../routes/appPaths";
import { usePlayAccess } from "../../hooks/usePlayAccess";
import { PlayPaywallScreen } from "../play/PlayPaywallScreen";

function parseLevelId(raw: string | null): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1 || n > 5) return 1;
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

  const altitudePct = Math.min(100, Math.round((state.altitude / state.targetAltitude) * 100));
  const shake = state.lastFeedback && !state.lastFeedback.correct && state.phase === "feedback";
  const rise = state.lastFeedback?.correct && state.phase === "playing";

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
        <div className="lexigo-fusee-hud">
          <div className="lexigo-fusee-hud-row">
            <Typography.Text>
              Altitude : <strong>{state.altitude}</strong> / {state.targetAltitude} m
            </Typography.Text>
            <Typography.Text>
              Score : <strong>{state.score}</strong>
            </Typography.Text>
          </div>
          <div className="lexigo-fusee-hud-row">
            <Typography.Text type="secondary">Progression</Typography.Text>
            <Progress percent={altitudePct} showInfo={false} strokeColor="#6161FF" />
          </div>
          <div className="lexigo-fusee-hud-row">
            <Typography.Text type="secondary">Carburant</Typography.Text>
            <Progress
              percent={state.fuel}
              showInfo={false}
              strokeColor={state.fuel <= 30 ? "#E2445C" : "#00C875"}
            />
          </div>
        </div>

        <div className="lexigo-fusee-stage">
          <div
            className={`lexigo-fusee-rocket-wrap${rise ? " lexigo-fusee-rocket-wrap--rise" : ""}${shake ? " lexigo-fusee-rocket-wrap--shake" : ""}`}
            style={{ bottom: `${12 + altitudePct * 0.45}%` }}
          >
            <span className="lexigo-fusee-rocket" role="img" aria-label="Fusée">
              🚀
            </span>
          </div>
          {state.phase === "won" ? (
            <span className="lexigo-fusee-planet" role="img" aria-label="Planète">
              🪐
            </span>
          ) : null}
        </div>

        {state.phase === "won" ? (
          <div className="lexigo-fusee-end">
            <Typography.Title level={3} style={{ marginTop: 0 }}>
              Mission réussie !
            </Typography.Title>
            <Typography.Paragraph type="secondary">
              Tu as atteint {level.title} avec {state.score} points.
            </Typography.Paragraph>
            <Space wrap>
              <Button type="primary" onClick={restart}>
                Rejouer
              </Button>
              <Button onClick={backToCatalog}>Choisir un niveau</Button>
            </Space>
          </div>
        ) : null}

        {state.phase === "lost" ? (
          <div className="lexigo-fusee-end">
            <Typography.Title level={3} style={{ marginTop: 0 }}>
              Carburant épuisé
            </Typography.Title>
            <Typography.Paragraph type="secondary">
              La fusée redescend… Révise les tables difficiles et réessaie.
            </Typography.Paragraph>
            <Space wrap>
              <Button type="primary" onClick={restart}>
                Recommencer
              </Button>
              <Button onClick={backToCatalog}>Choisir un niveau</Button>
            </Space>
          </div>
        ) : null}

        {(state.phase === "playing" || state.phase === "feedback") && (
          <div className="lexigo-fusee-question-block">
            <Typography.Title level={4} className="lexigo-fusee-question">
              {state.question.a} × {state.question.b} = ?
            </Typography.Title>

            {state.phase === "feedback" && state.lastFeedback && !state.lastFeedback.correct ? (
              <Alert
                type="warning"
                showIcon
                style={{ marginBottom: 12, borderRadius: 8 }}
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
              <Button type="primary" block style={{ marginTop: 12 }} onClick={continueAfterFeedback}>
                Continuer
              </Button>
            ) : null}
          </div>
        )}
      </Card>

      <Typography.Text type="secondary" className="lexigo-fusee-level-label">
        {level.title} · {level.subtitle}
      </Typography.Text>
    </>
  );
}

export function FuseeMultiplicationPage() {
  const [searchParams] = useSearchParams();
  const { session } = useParentAuth();
  const { loading: accessLoading, canPlay } = usePlayAccess();
  const levelId = parseLevelId(searchParams.get("niveau"));
  const annee = parseAnnee(searchParams.get("annee"));
  const level = getFuseeLevel(levelId);
  const { progress, loading } = useFuseeProgressLoader(annee, session);

  if (!level) {
    return (
      <div className="lexigo-fusee-page">
        <Alert type="error" message="Niveau inconnu" />
      </div>
    );
  }

  if (session && accessLoading) {
    return (
      <div className="lexigo-fusee-page lexigo-fusee-page--loading">
        <Spin size="large" />
      </div>
    );
  }

  if (session && !canPlay) {
    return (
      <div className="lexigo-fusee-page">
        <PlayPaywallScreen variant="parent" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="lexigo-fusee-page lexigo-fusee-page--loading">
        <Spin size="large" />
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
        initialProgress={progress}
      />
    </div>
  );
}
