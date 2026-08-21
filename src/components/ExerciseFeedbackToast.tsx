import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircleFilled, CloseCircleFilled } from "@ant-design/icons";
import { appAssetUrl } from "../appBaseUrl";

const FEEDBACK_OK = [
  "Correct",
  "Bien joué !",
  "Exact",
  "Bravo !",
  "C’est juste",
  "Parfait",
] as const;

const FEEDBACK_KO = [
  "À revoir",
  "Pas tout à fait",
  "Essaie encore",
  "Presque",
  "Incorrect",
  "Ce n’est pas ça",
] as const;

const MLLE_MARTIN_OK_SRC = appAssetUrl("francais/mlle-martin-ok.png");
/** Professeure de français — feedback Correct. */
export const FRANCAIS_PROF_NAME = "Mlle Martin";

const CONFETTI_COLORS = [
  "#6161FF",
  "#00C875",
  "#FDAB3D",
  "#E2445C",
  "#579BFC",
  "#A25DDC",
  "#FFD66B",
] as const;

export function pickExerciseFeedback(ok: boolean): string {
  const pool = ok ? FEEDBACK_OK : FEEDBACK_KO;
  return pool[Math.floor(Math.random() * pool.length)] ?? pool[0]!;
}

/** Durée d’affichage ≈ lecture (~200 mots/min), min / max confortables. */
export function exerciseFeedbackDisplayMs(text: string, celebrate?: boolean): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const chars = text.replace(/\s+/g, "").length;
  const byWords = (words / 200) * 60_000;
  const byChars = (chars / 14) * 1000;
  const raw = Math.max(byWords, byChars) + 600;
  const base = Math.min(4_500, Math.max(1_800, Math.round(raw)));
  // Prof + confettis : laisser le temps d’entrer et de lire
  return celebrate ? Math.max(base, 3_200) : base;
}

type ToastState = {
  visible: boolean;
  ok: boolean;
  text: string;
  celebrate: boolean;
};

type HookOptions = {
  /** Français : à chaque Correct, personnage + confettis. */
  celebrateOnOk?: boolean;
};

export function useExerciseFeedbackToast(options?: HookOptions) {
  const celebrateOnOk = options?.celebrateOnOk === true;
  const [state, setState] = useState<ToastState>({
    visible: false,
    ok: true,
    text: "",
    celebrate: false,
  });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onHiddenRef = useRef<(() => void) | null>(null);

  const clearTimer = () => {
    if (timerRef.current != null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const hideFeedback = () => {
    clearTimer();
    onHiddenRef.current = null;
    setState((s) => ({ ...s, visible: false, celebrate: false }));
  };

  const showFeedback = (
    ok: boolean,
    text: string,
    opts?: { onHidden?: () => void },
  ) => {
    clearTimer();
    onHiddenRef.current = opts?.onHidden ?? null;
    const celebrate = Boolean(ok && celebrateOnOk);
    setState({ visible: true, ok, text, celebrate });
    const ms = exerciseFeedbackDisplayMs(text, celebrate);
    timerRef.current = setTimeout(() => {
      setState((s) => ({ ...s, visible: false, celebrate: false }));
      timerRef.current = null;
      const cb = onHiddenRef.current;
      onHiddenRef.current = null;
      cb?.();
    }, ms);
  };

  useEffect(() => () => clearTimer(), []);

  return {
    feedbackVisible: state.visible,
    feedbackOk: state.ok,
    feedbackText: state.text,
    feedbackCelebrate: state.celebrate,
    showFeedback,
    hideFeedback,
  };
}

type ToastProps = {
  visible: boolean;
  ok: boolean;
  text: string;
  /** Français : personnage + confettis si Correct. */
  celebrate?: boolean;
};

function FeedbackConfetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: 8 + ((i * 17) % 84),
        delay: (i % 10) * 0.08,
        duration: 1.4 + (i % 5) * 0.18,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length]!,
        rotate: (i * 37) % 360,
        size: 6 + (i % 4) * 2,
      })),
    [],
  );

  return (
    <div className="lexigo-exercise-feedback-confetti" aria-hidden>
      {pieces.map((p) => (
        <span
          key={p.id}
          className="lexigo-exercise-feedback-confetti-piece"
          style={{
            left: `${p.left}%`,
            background: p.color,
            width: p.size,
            height: p.size * 0.55,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            ["--lexigo-confetti-rot" as string]: `${p.rotate}deg`,
          }}
        />
      ))}
    </div>
  );
}

/** Bandeau flottant Correct / À revoir (exercices). */
export function ExerciseFeedbackToast(props: ToastProps) {
  const { visible, ok, text, celebrate = false } = props;
  if (!visible) return null;
  const showMascot = ok && celebrate;
  return (
    <>
      <div
        className={[
          "lexigo-exercise-feedback-toast",
          ok ? "lexigo-exercise-feedback-toast--ok" : "lexigo-exercise-feedback-toast--ko",
        ].join(" ")}
        role="status"
        aria-live="polite"
      >
        <span className="lexigo-exercise-feedback-toast-inner">
          {ok ? <CheckCircleFilled /> : <CloseCircleFilled />}
          <span className="lexigo-exercise-feedback-toast-text">
            {text || (ok ? "Correct" : "À revoir")}
          </span>
        </span>
      </div>
      {showMascot ? (
        <div
          className="lexigo-exercise-feedback-mascot"
          aria-hidden
          data-character={FRANCAIS_PROF_NAME}
        >
          <div className="lexigo-exercise-feedback-mascot-stage">
            <FeedbackConfetti />
            <img
              className="lexigo-exercise-feedback-mascot-img"
              src={MLLE_MARTIN_OK_SRC}
              alt=""
              draggable={false}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
