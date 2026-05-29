import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useMemo, useState } from "react";

const PIECE_COUNT = 56;
/** Retrait du calque après la chute la plus longue (durée + délai + marge). */
const LAYER_MS = 7600;

const CELEBRATION_COLORS = ["#6161FF", "#00C875", "#FDAB3D", "#A25DDC", "#579BFC", "#ffffff"];

function driftPx(i: number): number {
  return Math.round(((i * 41.7) % 220) - 110);
}

function spinDeg(i: number): number {
  return 360 + ((i * 53) % 720);
}

function durationSec(i: number): number {
  return 3.15 + (i % 9) * 0.16;
}

function delaySec(i: number): number {
  return (i % 14) * 0.05;
}

function leftPercent(i: number): number {
  return (i * 17.913) % 100;
}

function pieceKind(i: number): "rect" | "ribbon" | "dot" {
  const m = i % 6;
  if (m === 0 || m === 5) return "ribbon";
  if (m === 3) return "dot";
  return "rect";
}

export function PlayPerfectCelebrationOverlay(props: { active: boolean }) {
  const [mounted, setMounted] = useState(false);
  const [showLayer, setShowLayer] = useState(false);
  const [burstId, setBurstId] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (!props.active) {
      setShowLayer(false);
      return;
    }
    setBurstId((b) => b + 1);
    setShowLayer(true);
    const t = window.setTimeout(() => setShowLayer(false), LAYER_MS);
    return () => window.clearTimeout(t);
  }, [props.active]);

  const pieces = useMemo(() => Array.from({ length: PIECE_COUNT }, (_, i) => i), [burstId]);

  if (!mounted || !showLayer) {
    return null;
  }

  const layer = (
    <div
      key={burstId}
      className="lexigo-perfect-celebration"
      aria-hidden="true"
    >
      {pieces.map((i) => {
        const kind = pieceKind(i);
        const cls =
          kind === "ribbon"
            ? "lexigo-perfect-celebration__piece lexigo-perfect-celebration__piece--ribbon"
            : kind === "dot"
              ? "lexigo-perfect-celebration__piece lexigo-perfect-celebration__piece--dot"
              : "lexigo-perfect-celebration__piece lexigo-perfect-celebration__piece--rect";
        return (
          <span
            key={`${burstId}-${i}`}
            className={cls}
            style={{
              left: `${leftPercent(i)}%`,
              ["--lexigo-cele-drift" as string]: `${driftPx(i)}px`,
              ["--lexigo-cele-spin" as string]: `${spinDeg(i)}deg`,
              ["--lexigo-cele-dur" as string]: `${durationSec(i)}s`,
              ["--lexigo-cele-delay" as string]: `${delaySec(i)}s`,
              backgroundColor: CELEBRATION_COLORS[i % CELEBRATION_COLORS.length],
            }}
          />
        );
      })}
    </div>
  );

  return createPortal(layer, document.body);
}
