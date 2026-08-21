import type { GeometryScene, GeoPoint, GeoPrimitive } from "./types";
import {
  angleArcPath,
  angleDegrees,
  distance,
  extendLine,
  extendRay,
  midpoint,
  pointMap,
  requirePoint,
  rightAngleMarkPoints,
} from "./geometryMath";

const STROKE = "#323338";
const ACCENT = "#1668dc";
const MUTED = "#676879";
const FILL_SOFT = "rgba(22, 104, 220, 0.12)";

function strokeProps(p: {
  stroke?: string;
  strokeWidth?: number;
  dashed?: boolean;
}) {
  return {
    stroke: p.stroke ?? STROKE,
    strokeWidth: p.strokeWidth ?? 2,
    strokeDasharray: p.dashed ? "6 5" : undefined,
    fill: "none" as const,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
}

function shouldShowPointLabel(pt: GeoPoint): boolean {
  if (pt.showLabel === false) return false;
  if (pt.showLabel === true) return true;
  return Boolean(pt.label ?? pt.id);
}

function renderPrimitive(
  prim: GeoPrimitive,
  map: Map<string, GeoPoint>,
  key: string,
) {
  switch (prim.kind) {
    case "point": {
      const pt = requirePoint(map, prim.pointId);
      return (
        <circle
          key={key}
          cx={pt.x}
          cy={pt.y}
          r={prim.r ?? 4}
          fill={prim.fill ?? ACCENT}
          stroke={prim.stroke ?? "#fff"}
          strokeWidth={prim.strokeWidth ?? 1.5}
        />
      );
    }
    case "segment": {
      const a = requirePoint(map, prim.from);
      const b = requirePoint(map, prim.to);
      return (
        <line
          key={key}
          x1={a.x}
          y1={a.y}
          x2={b.x}
          y2={b.y}
          {...strokeProps(prim)}
        />
      );
    }
    case "line": {
      const [idA, idB] = prim.through;
      const a = requirePoint(map, idA);
      const b = requirePoint(map, idB);
      const [p0, p1] = extendLine(a, b, prim.extend ?? 120);
      return (
        <line
          key={key}
          x1={p0.x}
          y1={p0.y}
          x2={p1.x}
          y2={p1.y}
          {...strokeProps(prim)}
        />
      );
    }
    case "ray": {
      const o = requirePoint(map, prim.origin);
      const t = requirePoint(map, prim.through);
      const [p0, p1] = extendRay(o, t, prim.extend ?? 100);
      return (
        <line
          key={key}
          x1={p0.x}
          y1={p0.y}
          x2={p1.x}
          y2={p1.y}
          {...strokeProps(prim)}
        />
      );
    }
    case "circle": {
      const c = requirePoint(map, prim.center);
      let r = prim.radius ?? 0;
      if (prim.through) {
        const on = requirePoint(map, prim.through);
        r = distance(c, on);
      }
      const sp = strokeProps(prim);
      return (
        <circle
          key={key}
          cx={c.x}
          cy={c.y}
          r={r}
          {...sp}
          fill={prim.fill ?? "none"}
          fillOpacity={prim.fillOpacity}
        />
      );
    }
    case "polygon": {
      const pts = prim.vertices.map((id) => requirePoint(map, id));
      const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
      const closed = prim.closed !== false;
      const sp = strokeProps(prim);
      return (
        <path
          key={key}
          d={closed ? `${d} Z` : d}
          {...sp}
          fill={prim.fill ?? FILL_SOFT}
          fillOpacity={prim.fillOpacity}
        />
      );
    }
    case "angle": {
      const at = requirePoint(map, prim.at);
      const from = requirePoint(map, prim.from);
      const to = requirePoint(map, prim.to);
      const radius = prim.radius ?? 28;
      const deg = angleDegrees(from, at, to);
      const isRight =
        prim.rightAngleMark === true ||
        (prim.rightAngleMark !== false && Math.abs(deg - 90) < 2);

      if (isRight && prim.rightAngleMark !== false) {
        const mark = rightAngleMarkPoints(at, from, to, radius * 0.55);
        const d = `M ${mark[0]!.x} ${mark[0]!.y} L ${mark[1]!.x} ${mark[1]!.y} L ${mark[2]!.x} ${mark[2]!.y}`;
        return (
          <g key={key}>
            <path d={d} {...strokeProps({ ...prim, stroke: prim.stroke ?? ACCENT })} />
            {prim.measureLabel ? (
              <text
                x={midpoint(mark[1]!, at).x + 6}
                y={midpoint(mark[1]!, at).y + 4}
                fill={MUTED}
                fontSize={12}
                fontFamily="Figtree, system-ui, sans-serif"
              >
                {prim.measureLabel}
              </text>
            ) : null}
          </g>
        );
      }

      const arc = angleArcPath(at, from, to, radius);
      const bisectorAngle =
        (Math.atan2(from.y - at.y, from.x - at.x) +
          Math.atan2(to.y - at.y, to.x - at.x)) /
        2;
      // Prefer label toward the smaller wedge
      let labelAngle = bisectorAngle;
      const a0 = Math.atan2(from.y - at.y, from.x - at.x);
      const a1 = Math.atan2(to.y - at.y, to.x - at.x);
      let delta = a1 - a0;
      while (delta > Math.PI) delta -= 2 * Math.PI;
      while (delta < -Math.PI) delta += 2 * Math.PI;
      labelAngle = a0 + delta / 2;
      const lx = at.x + (radius + 14) * Math.cos(labelAngle);
      const ly = at.y + (radius + 14) * Math.sin(labelAngle);

      return (
        <g key={key}>
          <path
            d={arc}
            {...strokeProps({ ...prim, stroke: prim.stroke ?? ACCENT })}
            fill={prim.fill ?? "none"}
            fillOpacity={prim.fillOpacity}
          />
          {prim.measureLabel ? (
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={MUTED}
              fontSize={12}
              fontFamily="Figtree, system-ui, sans-serif"
            >
              {prim.measureLabel}
            </text>
          ) : null}
        </g>
      );
    }
    case "label": {
      return (
        <text
          key={key}
          x={prim.x}
          y={prim.y}
          textAnchor={prim.anchor ?? "middle"}
          fill={prim.fill ?? MUTED}
          fontSize={prim.fontSize ?? 13}
          fontFamily="Figtree, system-ui, sans-serif"
        >
          {prim.text}
        </text>
      );
    }
    default:
      return null;
  }
}

export type GeometryFigureViewProps = {
  scene: GeometryScene;
  className?: string;
};

export function GeometryFigureView({ scene, className }: GeometryFigureViewProps) {
  const map = pointMap(scene.points);
  const pad = scene.padding ?? 16;
  const viewBox = `${-pad} ${-pad} ${scene.width + pad * 2} ${scene.height + pad * 2}`;

  return (
    <figure
      className={["lexigo-geometry-figure", className].filter(Boolean).join(" ")}
    >
      <svg
        className="lexigo-geometry-figure-svg"
        viewBox={viewBox}
        role="img"
        aria-label={scene.title}
        width="100%"
        height="100%"
      >
        {scene.primitives.map((prim, i) =>
          renderPrimitive(prim, map, `${scene.id}-${prim.kind}-${i}`),
        )}
        {scene.points.map((pt) => {
          if (!shouldShowPointLabel(pt)) return null;
          const text = pt.label ?? pt.id;
          return (
            <text
              key={`lbl-${pt.id}`}
              x={pt.x + (pt.labelDx ?? 8)}
              y={pt.y + (pt.labelDy ?? -8)}
              fill={STROKE}
              fontSize={14}
              fontWeight={600}
              fontFamily="Figtree, system-ui, sans-serif"
            >
              {text}
            </text>
          );
        })}
      </svg>
      <figcaption className="lexigo-geometry-figure-caption">{scene.title}</figcaption>
    </figure>
  );
}
