import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Typography } from "antd";
import { ArrowLeftOutlined, ArrowRightOutlined } from "@ant-design/icons";

const SWIPE_THRESHOLD_PX = 80;
const EXIT_DURATION_MS = 240;

export type SwipeCardHandle = {
  triggerKnown: () => void;
  triggerUnknown: () => void;
};

type SwipeCardProps = {
  word: string;
  onKnown: () => void;
  onUnknown: () => void;
  disabled?: boolean;
};

export const SwipeCard = forwardRef<SwipeCardHandle, SwipeCardProps>(function SwipeCard(
  props,
  ref,
) {
  const { word, onKnown, onUnknown, disabled } = props;
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [exitDir, setExitDir] = useState<"left" | "right" | null>(null);
  const startXRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setExitDir(null);
    setDragX(0);
  }, [word]);

  useEffect(
    () => () => {
      if (exitTimerRef.current != null) {
        window.clearTimeout(exitTimerRef.current);
      }
    },
    [],
  );

  const triggerExit = useCallback(
    (dir: "left" | "right") => {
      if (exitDir || disabled) return;
      setDragging(false);
      pointerIdRef.current = null;
      setExitDir(dir);
      exitTimerRef.current = window.setTimeout(() => {
        if (dir === "right") onKnown();
        else onUnknown();
      }, EXIT_DURATION_MS);
    },
    [exitDir, disabled, onKnown, onUnknown],
  );

  useImperativeHandle(
    ref,
    () => ({
      triggerKnown: () => triggerExit("right"),
      triggerUnknown: () => triggerExit("left"),
    }),
    [triggerExit],
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || exitDir) return;
    pointerIdRef.current = e.pointerId;
    startXRef.current = e.clientX;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || pointerIdRef.current !== e.pointerId || disabled || exitDir) return;
    setDragX(e.clientX - startXRef.current);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    const delta = e.clientX - startXRef.current;
    pointerIdRef.current = null;
    setDragging(false);
    if (disabled || exitDir) {
      setDragX(0);
      return;
    }
    if (delta >= SWIPE_THRESHOLD_PX) {
      triggerExit("right");
    } else if (delta <= -SWIPE_THRESHOLD_PX) {
      triggerExit("left");
    } else {
      setDragX(0);
    }
  };

  const onPointerCancel = () => {
    pointerIdRef.current = null;
    setDragging(false);
    if (!exitDir) setDragX(0);
  };

  const cardTransform =
    exitDir === "right"
      ? "translateX(140%) rotate(22deg)"
      : exitDir === "left"
        ? "translateX(-140%) rotate(-22deg)"
        : dragX
          ? `translateX(${dragX}px) rotate(${dragX / 40}deg)`
          : undefined;

  const cardTransition = exitDir
    ? `transform ${EXIT_DURATION_MS}ms ease-out, opacity ${EXIT_DURATION_MS}ms ease-out`
    : dragging
      ? "none"
      : "transform 0.2s ease";

  const cardOpacity = exitDir ? 0 : 1;

  return (
    <div className="lexigo-play-swipe-stage">
      <ArrowLeftOutlined
        className="lexigo-play-swipe-stage-arrow lexigo-play-swipe-stage-arrow--left"
        aria-hidden
      />

      <div className="lexigo-play-swipe-card-wrap">
        <div
          className={`lexigo-play-swipe-card${dragging ? " lexigo-play-swipe-card--dragging" : ""}`}
          style={{
            transform: cardTransform,
            transition: cardTransition,
            opacity: cardOpacity,
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          role="group"
          aria-label={`Mot : ${word}`}
        >
          <Typography.Title level={2} className="lexigo-play-swipe-card-word">
            {word}
          </Typography.Title>
        </div>
      </div>

      <ArrowRightOutlined
        className="lexigo-play-swipe-stage-arrow lexigo-play-swipe-stage-arrow--right"
        aria-hidden
      />
    </div>
  );
});
