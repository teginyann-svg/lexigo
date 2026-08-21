import type { GeoPoint } from "./types";

export type Vec2 = { x: number; y: number };

export function vec(x: number, y: number): Vec2 {
  return { x, y };
}

export function distance(a: Vec2, b: Vec2): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.hypot(dx, dy);
}

export function midpoint(a: Vec2, b: Vec2): Vec2 {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function sub(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function add(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function scale(v: Vec2, k: number): Vec2 {
  return { x: v.x * k, y: v.y * k };
}

export function normalize(v: Vec2): Vec2 {
  const len = Math.hypot(v.x, v.y);
  if (len < 1e-9) return { x: 0, y: 0 };
  return { x: v.x / len, y: v.y / len };
}

/** Angle of vector from → to, in radians (SVG y-down). */
export function angleOf(from: Vec2, to: Vec2): number {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

/** Interior angle at `vertex` between `a` and `b`, degrees in (0, 180]. */
export function angleDegrees(a: Vec2, vertex: Vec2, b: Vec2): number {
  const v1 = normalize(sub(a, vertex));
  const v2 = normalize(sub(b, vertex));
  const dot = Math.max(-1, Math.min(1, v1.x * v2.x + v1.y * v2.y));
  return (Math.acos(dot) * 180) / Math.PI;
}

/** Extend the line through A–B by `amount` beyond each endpoint. */
export function extendLine(a: Vec2, b: Vec2, amount: number): [Vec2, Vec2] {
  const dir = normalize(sub(b, a));
  return [add(a, scale(dir, -amount)), add(b, scale(dir, amount))];
}

/** Ray from origin through `through`, extended by `amount` past `through`. */
export function extendRay(origin: Vec2, through: Vec2, amount: number): [Vec2, Vec2] {
  const dir = normalize(sub(through, origin));
  const end = add(through, scale(dir, amount));
  return [origin, end];
}

/** Regular n-gon inscribed in circle center `c`, radius `r`, starting angle (rad). */
export function regularPolygon(
  c: Vec2,
  r: number,
  n: number,
  startAngle = -Math.PI / 2,
): Vec2[] {
  const pts: Vec2[] = [];
  for (let i = 0; i < n; i += 1) {
    const a = startAngle + (i * 2 * Math.PI) / n;
    pts.push({ x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) });
  }
  return pts;
}

export function pointMap(points: GeoPoint[]): Map<string, GeoPoint> {
  return new Map(points.map((p) => [p.id, p]));
}

export function requirePoint(
  map: Map<string, GeoPoint>,
  id: string,
): GeoPoint {
  const p = map.get(id);
  if (!p) throw new Error(`Geometry scene: unknown point "${id}"`);
  return p;
}

/** Point on unit circle from angle (degrees), relative to vertex. */
export function pointFromAngle(
  vertex: Vec2,
  degrees: number,
  radius: number,
): Vec2 {
  const rad = (degrees * Math.PI) / 180;
  return {
    x: vertex.x + radius * Math.cos(rad),
    y: vertex.y - radius * Math.sin(rad), // math y-up feel for angles in figures
  };
}

/**
 * SVG arc path for angle mark at `at` between directions to `from` and `to`.
 * Uses the smaller arc.
 */
export function angleArcPath(
  at: Vec2,
  from: Vec2,
  to: Vec2,
  radius: number,
): string {
  const a0 = angleOf(at, from);
  const a1 = angleOf(at, to);
  let delta = a1 - a0;
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta < -Math.PI) delta += 2 * Math.PI;
  const large = Math.abs(delta) > Math.PI ? 1 : 0;
  const sweep = delta > 0 ? 1 : 0;
  const p0 = {
    x: at.x + radius * Math.cos(a0),
    y: at.y + radius * Math.sin(a0),
  };
  const p1 = {
    x: at.x + radius * Math.cos(a1),
    y: at.y + radius * Math.sin(a1),
  };
  return `M ${p0.x} ${p0.y} A ${radius} ${radius} 0 ${large} ${sweep} ${p1.x} ${p1.y}`;
}

/** Right-angle square mark at vertex between from/to. */
export function rightAngleMarkPoints(
  at: Vec2,
  from: Vec2,
  to: Vec2,
  size: number,
): Vec2[] {
  const u = normalize(sub(from, at));
  const v = normalize(sub(to, at));
  return [
    add(at, scale(u, size)),
    add(add(at, scale(u, size)), scale(v, size)),
    add(at, scale(v, size)),
  ];
}
