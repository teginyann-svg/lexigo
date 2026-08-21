/**
 * SVG scenes for « Figures géométriques planes » lessons.
 * Keys are `figureId` values referenced from geometryCourse sections.
 */

import type { GeometryScene } from "./draw/types";
import { regularPolygon } from "./draw/geometryMath";

function scene(
  partial: Omit<GeometryScene, "width" | "height"> & {
    width?: number;
    height?: number;
  },
): GeometryScene {
  return {
    width: partial.width ?? 360,
    height: partial.height ?? 220,
    padding: partial.padding,
    id: partial.id,
    title: partial.title,
    points: partial.points,
    primitives: partial.primitives,
  };
}

/** Point A alone. */
export const FIG_POINT: GeometryScene = scene({
  id: "fig-point",
  title: "Un point A",
  points: [{ id: "A", x: 180, y: 110 }],
  primitives: [{ kind: "point", pointId: "A" }],
});

/** Infinite line (AB). */
export const FIG_LINE: GeometryScene = scene({
  id: "fig-line",
  title: "La droite (AB)",
  points: [
    { id: "A", x: 110, y: 130 },
    { id: "B", x: 250, y: 80 },
  ],
  primitives: [
    { kind: "line", through: ["A", "B"], stroke: "#1668dc" },
    { kind: "point", pointId: "A" },
    { kind: "point", pointId: "B" },
  ],
});

/** Segment [AB] with midpoint M. */
export const FIG_SEGMENT: GeometryScene = scene({
  id: "fig-segment",
  title: "Le segment [AB]",
  points: [
    { id: "A", x: 100, y: 140 },
    { id: "B", x: 260, y: 70 },
    { id: "M", x: 180, y: 105, labelDy: 16, labelDx: -4 },
  ],
  primitives: [
    { kind: "segment", from: "A", to: "B", stroke: "#1668dc", strokeWidth: 2.5 },
    { kind: "point", pointId: "A" },
    { kind: "point", pointId: "B" },
    { kind: "point", pointId: "M", r: 3.5 },
    {
      kind: "label",
      text: "milieu",
      x: 210,
      y: 128,
      fill: "#676879",
      fontSize: 12,
    },
  ],
});

/** Ray [AB). */
export const FIG_RAY: GeometryScene = scene({
  id: "fig-ray",
  title: "La demi-droite [AB)",
  points: [
    { id: "A", x: 80, y: 140 },
    { id: "B", x: 200, y: 90 },
  ],
  primitives: [
    { kind: "ray", origin: "A", through: "B", extend: 140, stroke: "#1668dc" },
    { kind: "point", pointId: "A" },
    { kind: "point", pointId: "B" },
  ],
});

/** Angle definition ∠AOB. */
export const FIG_ANGLE_DEF: GeometryScene = scene({
  id: "fig-angle-def",
  title: "Angle ∠AOB",
  points: [
    { id: "O", x: 160, y: 150 },
    { id: "A", x: 280, y: 150 },
    { id: "B", x: 220, y: 50 },
  ],
  primitives: [
    { kind: "ray", origin: "O", through: "A", extend: 40 },
    { kind: "ray", origin: "O", through: "B", extend: 40 },
    {
      kind: "angle",
      at: "O",
      from: "A",
      to: "B",
      radius: 36,
      measureLabel: "∠AOB",
      fill: "rgba(22, 104, 220, 0.15)",
      fillOpacity: 1,
    },
    { kind: "point", pointId: "O" },
    { kind: "point", pointId: "A" },
    { kind: "point", pointId: "B" },
  ],
});

/** Acute, right, obtuse. */
export const FIG_ANGLE_TYPES: GeometryScene = scene({
  id: "fig-angle-types",
  title: "Angles aigu, droit et obtus",
  width: 400,
  height: 200,
  points: [
    { id: "O1", x: 70, y: 150, label: "O" },
    { id: "A1", x: 150, y: 150, showLabel: false },
    { id: "B1", x: 130, y: 70, showLabel: false },
    { id: "O2", x: 200, y: 150, label: "O" },
    { id: "A2", x: 280, y: 150, showLabel: false },
    { id: "B2", x: 200, y: 70, showLabel: false },
    { id: "O3", x: 320, y: 150, label: "O" },
    { id: "A3", x: 390, y: 150, showLabel: false },
    { id: "B3", x: 280, y: 70, showLabel: false },
  ],
  primitives: [
    { kind: "ray", origin: "O1", through: "A1", extend: 10 },
    { kind: "ray", origin: "O1", through: "B1", extend: 10 },
    {
      kind: "angle",
      at: "O1",
      from: "A1",
      to: "B1",
      radius: 28,
      measureLabel: "aigu",
      fill: "rgba(22, 104, 220, 0.12)",
    },
    { kind: "point", pointId: "O1" },

    { kind: "ray", origin: "O2", through: "A2", extend: 10 },
    { kind: "ray", origin: "O2", through: "B2", extend: 10 },
    {
      kind: "angle",
      at: "O2",
      from: "A2",
      to: "B2",
      radius: 26,
      rightAngleMark: true,
      measureLabel: "90°",
    },
    { kind: "point", pointId: "O2" },

    { kind: "ray", origin: "O3", through: "A3", extend: 10 },
    { kind: "ray", origin: "O3", through: "B3", extend: 10 },
    {
      kind: "angle",
      at: "O3",
      from: "A3",
      to: "B3",
      radius: 28,
      measureLabel: "obtus",
      fill: "rgba(22, 104, 220, 0.12)",
    },
    { kind: "point", pointId: "O3" },
  ],
});

/** Complementary (left) and supplementary (right). */
export const FIG_ANGLE_COMP_SUP: GeometryScene = scene({
  id: "fig-angle-comp-sup",
  title: "Complémentaires et supplémentaires",
  width: 400,
  height: 210,
  points: [
    { id: "O", x: 90, y: 160 },
    { id: "H", x: 180, y: 160, showLabel: false },
    { id: "V", x: 90, y: 50, showLabel: false },
    { id: "D", x: 150, y: 80, showLabel: false },
    { id: "P", x: 260, y: 120 },
    { id: "L", x: 200, y: 120, showLabel: false },
    { id: "R", x: 380, y: 120, showLabel: false },
    { id: "U", x: 320, y: 50, showLabel: false },
  ],
  primitives: [
    { kind: "ray", origin: "O", through: "H", extend: 5 },
    { kind: "ray", origin: "O", through: "V", extend: 5 },
    { kind: "ray", origin: "O", through: "D", extend: 5 },
    {
      kind: "angle",
      at: "O",
      from: "H",
      to: "D",
      radius: 26,
      measureLabel: "α",
      fill: "rgba(22, 104, 220, 0.15)",
    },
    {
      kind: "angle",
      at: "O",
      from: "D",
      to: "V",
      radius: 34,
      measureLabel: "β",
      stroke: "#00C875",
      fill: "rgba(0, 200, 117, 0.12)",
    },
    { kind: "point", pointId: "O" },
    { kind: "label", text: "α + β = 90°", x: 95, y: 195, fontSize: 12 },

    { kind: "segment", from: "L", to: "R" },
    { kind: "ray", origin: "P", through: "U", extend: 20 },
    {
      kind: "angle",
      at: "P",
      from: "L",
      to: "U",
      radius: 28,
      measureLabel: "γ",
      fill: "rgba(22, 104, 220, 0.15)",
    },
    {
      kind: "angle",
      at: "P",
      from: "U",
      to: "R",
      radius: 36,
      measureLabel: "δ",
      stroke: "#00C875",
      fill: "rgba(0, 200, 117, 0.12)",
    },
    { kind: "point", pointId: "P" },
    { kind: "label", text: "γ + δ = 180°", x: 300, y: 195, fontSize: 12 },
  ],
});

/** Generic triangle ABC. */
export const FIG_TRIANGLE: GeometryScene = scene({
  id: "fig-triangle",
  title: "Triangle ABC",
  points: [
    { id: "A", x: 180, y: 40 },
    { id: "B", x: 70, y: 180 },
    { id: "C", x: 300, y: 170 },
  ],
  primitives: [
    {
      kind: "polygon",
      vertices: ["A", "B", "C"],
      fill: "rgba(22, 104, 220, 0.1)",
      stroke: "#1668dc",
    },
    { kind: "point", pointId: "A" },
    { kind: "point", pointId: "B" },
    { kind: "point", pointId: "C" },
  ],
});

/** Scalène, isocèle, équilatéral. */
export const FIG_TRIANGLES_SIDES: GeometryScene = scene({
  id: "fig-triangles-sides",
  title: "Scalène, isocèle, équilatéral",
  width: 420,
  height: 200,
  points: [
    { id: "A1", x: 70, y: 40, label: "A" },
    { id: "B1", x: 30, y: 170, label: "B" },
    { id: "C1", x: 130, y: 160, label: "C" },
    { id: "A2", x: 210, y: 40, label: "A" },
    { id: "B2", x: 160, y: 170, label: "B" },
    { id: "C2", x: 260, y: 170, label: "C" },
    { id: "A3", x: 340, y: 45, label: "A" },
    { id: "B3", x: 295, y: 170, label: "B" },
    { id: "C3", x: 385, y: 170, label: "C" },
  ],
  primitives: [
    {
      kind: "polygon",
      vertices: ["A1", "B1", "C1"],
      fill: "rgba(22, 104, 220, 0.08)",
    },
    { kind: "point", pointId: "A1" },
    { kind: "point", pointId: "B1" },
    { kind: "point", pointId: "C1" },
    { kind: "label", text: "scalène", x: 75, y: 195, fontSize: 12 },

    {
      kind: "polygon",
      vertices: ["A2", "B2", "C2"],
      fill: "rgba(0, 200, 117, 0.1)",
      stroke: "#00C875",
    },
    { kind: "point", pointId: "A2" },
    { kind: "point", pointId: "B2" },
    { kind: "point", pointId: "C2" },
    { kind: "label", text: "isocèle", x: 210, y: 195, fontSize: 12 },

    {
      kind: "polygon",
      vertices: ["A3", "B3", "C3"],
      fill: "rgba(162, 93, 220, 0.1)",
      stroke: "#A25DDC",
    },
    { kind: "point", pointId: "A3" },
    { kind: "point", pointId: "B3" },
    { kind: "point", pointId: "C3" },
    { kind: "label", text: "équilatéral", x: 340, y: 195, fontSize: 12 },
  ],
});

/** Right triangle. */
export const FIG_TRIANGLE_RIGHT: GeometryScene = scene({
  id: "fig-triangle-right",
  title: "Triangle rectangle",
  points: [
    { id: "A", x: 80, y: 170 },
    { id: "B", x: 280, y: 170 },
    { id: "C", x: 80, y: 50 },
  ],
  primitives: [
    {
      kind: "polygon",
      vertices: ["A", "B", "C"],
      fill: "rgba(22, 104, 220, 0.1)",
      stroke: "#1668dc",
    },
    {
      kind: "angle",
      at: "A",
      from: "B",
      to: "C",
      radius: 22,
      rightAngleMark: true,
    },
    { kind: "point", pointId: "A" },
    { kind: "point", pointId: "B" },
    { kind: "point", pointId: "C" },
  ],
});

/** Parallelogram. */
export const FIG_PARALLELOGRAM: GeometryScene = scene({
  id: "fig-parallelogram",
  title: "Parallélogramme ABCD",
  points: [
    { id: "A", x: 90, y: 160 },
    { id: "B", x: 240, y: 160 },
    { id: "C", x: 290, y: 70 },
    { id: "D", x: 140, y: 70 },
  ],
  primitives: [
    {
      kind: "polygon",
      vertices: ["A", "B", "C", "D"],
      fill: "rgba(22, 104, 220, 0.1)",
      stroke: "#1668dc",
    },
    { kind: "point", pointId: "A" },
    { kind: "point", pointId: "B" },
    { kind: "point", pointId: "C" },
    { kind: "point", pointId: "D" },
  ],
});

/** Rectangle, rhombus, square. */
export const FIG_QUAD_SPECIAL: GeometryScene = scene({
  id: "fig-quad-special",
  title: "Rectangle, losange, carré",
  width: 420,
  height: 200,
  points: [
    { id: "A1", x: 40, y: 150, label: "A" },
    { id: "B1", x: 140, y: 150, label: "B" },
    { id: "C1", x: 140, y: 70, label: "C" },
    { id: "D1", x: 40, y: 70, label: "D" },
    { id: "A2", x: 200, y: 160, label: "A" },
    { id: "B2", x: 270, y: 110, label: "B" },
    { id: "C2", x: 240, y: 40, label: "C" },
    { id: "D2", x: 170, y: 90, label: "D" },
    { id: "A3", x: 310, y: 160, label: "A" },
    { id: "B3", x: 390, y: 160, label: "B" },
    { id: "C3", x: 390, y: 80, label: "C" },
    { id: "D3", x: 310, y: 80, label: "D" },
  ],
  primitives: [
    {
      kind: "polygon",
      vertices: ["A1", "B1", "C1", "D1"],
      fill: "rgba(22, 104, 220, 0.1)",
    },
    {
      kind: "angle",
      at: "A1",
      from: "B1",
      to: "D1",
      radius: 14,
      rightAngleMark: true,
    },
    { kind: "point", pointId: "A1" },
    { kind: "point", pointId: "B1" },
    { kind: "point", pointId: "C1" },
    { kind: "point", pointId: "D1" },
    { kind: "label", text: "rectangle", x: 90, y: 185, fontSize: 12 },

    {
      kind: "polygon",
      vertices: ["A2", "B2", "C2", "D2"],
      fill: "rgba(0, 200, 117, 0.1)",
      stroke: "#00C875",
    },
    { kind: "point", pointId: "A2" },
    { kind: "point", pointId: "B2" },
    { kind: "point", pointId: "C2" },
    { kind: "point", pointId: "D2" },
    { kind: "label", text: "losange", x: 220, y: 185, fontSize: 12 },

    {
      kind: "polygon",
      vertices: ["A3", "B3", "C3", "D3"],
      fill: "rgba(162, 93, 220, 0.1)",
      stroke: "#A25DDC",
    },
    {
      kind: "angle",
      at: "A3",
      from: "B3",
      to: "D3",
      radius: 14,
      rightAngleMark: true,
    },
    { kind: "point", pointId: "A3" },
    { kind: "point", pointId: "B3" },
    { kind: "point", pointId: "C3" },
    { kind: "point", pointId: "D3" },
    { kind: "label", text: "carré", x: 350, y: 185, fontSize: 12 },
  ],
});

/** Isosceles trapezoid. */
export const FIG_TRAPEZOID: GeometryScene = scene({
  id: "fig-trapezoid",
  title: "Trapèze isocèle",
  points: [
    { id: "A", x: 60, y: 170 },
    { id: "B", x: 300, y: 170 },
    { id: "C", x: 250, y: 60 },
    { id: "D", x: 110, y: 60 },
  ],
  primitives: [
    {
      kind: "polygon",
      vertices: ["A", "B", "C", "D"],
      fill: "rgba(22, 104, 220, 0.1)",
      stroke: "#1668dc",
    },
    { kind: "segment", from: "A", to: "B", stroke: "#1668dc", strokeWidth: 3 },
    { kind: "segment", from: "D", to: "C", stroke: "#1668dc", strokeWidth: 3 },
    { kind: "point", pointId: "A" },
    { kind: "point", pointId: "B" },
    { kind: "point", pointId: "C" },
    { kind: "point", pointId: "D" },
    { kind: "label", text: "bases", x: 180, y: 195, fontSize: 12 },
  ],
});

/** Circle with center and radius. */
export const FIG_CIRCLE: GeometryScene = scene({
  id: "fig-circle",
  title: "Cercle de centre O",
  points: [
    { id: "O", x: 180, y: 110 },
    { id: "A", x: 280, y: 110 },
  ],
  primitives: [
    {
      kind: "circle",
      center: "O",
      through: "A",
      stroke: "#1668dc",
      strokeWidth: 2,
    },
    { kind: "segment", from: "O", to: "A", stroke: "#323338", dashed: true },
    { kind: "point", pointId: "O" },
    { kind: "point", pointId: "A" },
    { kind: "label", text: "r", x: 230, y: 100, fontSize: 13 },
  ],
});

/** Disk (filled). */
export const FIG_DISK: GeometryScene = scene({
  id: "fig-disk",
  title: "Disque (intérieur du cercle)",
  points: [
    { id: "O", x: 180, y: 110 },
    { id: "A", x: 270, y: 110, showLabel: false },
  ],
  primitives: [
    {
      kind: "circle",
      center: "O",
      through: "A",
      fill: "rgba(22, 104, 220, 0.18)",
      stroke: "#1668dc",
    },
    { kind: "point", pointId: "O" },
  ],
});

/** Circle vocabulary: radius, diameter, chord. */
export const FIG_CIRCLE_VOCAB: GeometryScene = scene({
  id: "fig-circle-vocab",
  title: "Rayon, diamètre, corde",
  points: [
    { id: "O", x: 180, y: 110 },
    { id: "A", x: 280, y: 110 },
    { id: "B", x: 80, y: 110 },
    { id: "C", x: 220, y: 40 },
    { id: "D", x: 250, y: 170 },
  ],
  primitives: [
    { kind: "circle", center: "O", through: "A", stroke: "#1668dc" },
    { kind: "segment", from: "O", to: "A", stroke: "#1668dc", strokeWidth: 2.5 },
    { kind: "segment", from: "B", to: "A", stroke: "#A25DDC", strokeWidth: 2.5 },
    { kind: "segment", from: "C", to: "D", stroke: "#00C875", strokeWidth: 2.5 },
    { kind: "point", pointId: "O" },
    { kind: "point", pointId: "A" },
    { kind: "point", pointId: "B" },
    { kind: "point", pointId: "C" },
    { kind: "point", pointId: "D" },
    { kind: "label", text: "rayon", x: 235, y: 98, fontSize: 11, fill: "#1668dc" },
    { kind: "label", text: "diamètre", x: 180, y: 128, fontSize: 11, fill: "#A25DDC" },
    { kind: "label", text: "corde", x: 260, y: 100, fontSize: 11, fill: "#00C875" },
  ],
});

const polyDemo = regularPolygon({ x: 180, y: 110 }, 75, 6);
const pentCentered = regularPolygon({ x: 110, y: 115 }, 78, 5);
const hexCentered = regularPolygon({ x: 300, y: 110 }, 75, 6);

/** Generic polygon outline. */
export const FIG_POLYGON: GeometryScene = scene({
  id: "fig-polygon",
  title: "Polygone (exemple : hexagone)",
  points: polyDemo.map((p, i) => ({
    id: String.fromCharCode(65 + i),
    x: p.x,
    y: p.y,
  })),
  primitives: [
    {
      kind: "polygon",
      vertices: polyDemo.map((_, i) => String.fromCharCode(65 + i)),
      fill: "rgba(22, 104, 220, 0.1)",
      stroke: "#1668dc",
    },
    ...polyDemo.map((_, i) => ({
      kind: "point" as const,
      pointId: String.fromCharCode(65 + i),
    })),
  ],
});

/** Regular pentagon + hexagon in a circle. */
export const FIG_REGULAR_POLYGONS: GeometryScene = scene({
  id: "fig-regular-polygons",
  title: "Polygones réguliers inscrits",
  width: 400,
  height: 220,
  points: [
    { id: "O1", x: 110, y: 115, showLabel: false },
    ...pentCentered.map((p, i) => ({
      id: `P${i}`,
      x: p.x,
      y: p.y,
      label: String.fromCharCode(65 + i),
    })),
    { id: "O2", x: 300, y: 110, showLabel: false },
    ...hexCentered.map((p, i) => ({
      id: `H${i}`,
      x: p.x,
      y: p.y,
      label: String.fromCharCode(65 + i),
    })),
  ],
  primitives: [
    {
      kind: "circle",
      center: "O1",
      radius: 78,
      dashed: true,
      stroke: "#C3C6D4",
      strokeWidth: 1.5,
    },
    {
      kind: "polygon",
      vertices: pentCentered.map((_, i) => `P${i}`),
      fill: "rgba(22, 104, 220, 0.12)",
      stroke: "#1668dc",
    },
    ...pentCentered.map((_, i) => ({ kind: "point" as const, pointId: `P${i}` })),
    { kind: "label", text: "pentagone", x: 110, y: 210, fontSize: 12 },

    {
      kind: "circle",
      center: "O2",
      radius: 75,
      dashed: true,
      stroke: "#C3C6D4",
      strokeWidth: 1.5,
    },
    {
      kind: "polygon",
      vertices: hexCentered.map((_, i) => `H${i}`),
      fill: "rgba(0, 200, 117, 0.12)",
      stroke: "#00C875",
    },
    ...hexCentered.map((_, i) => ({ kind: "point" as const, pointId: `H${i}` })),
    { kind: "label", text: "hexagone", x: 300, y: 210, fontSize: 12 },
  ],
});

const FIGURES_BY_ID: Record<string, GeometryScene> = {
  "fig-point": FIG_POINT,
  "fig-line": FIG_LINE,
  "fig-segment": FIG_SEGMENT,
  "fig-ray": FIG_RAY,
  "fig-angle-def": FIG_ANGLE_DEF,
  "fig-angle-types": FIG_ANGLE_TYPES,
  "fig-angle-comp-sup": FIG_ANGLE_COMP_SUP,
  "fig-triangle": FIG_TRIANGLE,
  "fig-triangles-sides": FIG_TRIANGLES_SIDES,
  "fig-triangle-right": FIG_TRIANGLE_RIGHT,
  "fig-parallelogram": FIG_PARALLELOGRAM,
  "fig-quad-special": FIG_QUAD_SPECIAL,
  "fig-trapezoid": FIG_TRAPEZOID,
  "fig-circle": FIG_CIRCLE,
  "fig-disk": FIG_DISK,
  "fig-circle-vocab": FIG_CIRCLE_VOCAB,
  "fig-polygon": FIG_POLYGON,
  "fig-regular-polygons": FIG_REGULAR_POLYGONS,
};

export function getGeometryFigure(figureId: string): GeometryScene | undefined {
  return FIGURES_BY_ID[figureId];
}

export function listGeometryFigureIds(): string[] {
  return Object.keys(FIGURES_BY_ID);
}
