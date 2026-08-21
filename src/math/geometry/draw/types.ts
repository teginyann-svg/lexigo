/** Declarative plane-geometry scene model (SVG renderer). */

export type GeoPoint = {
  id: string;
  x: number;
  y: number;
  /** Shown next to the point when true (default true if label omitted and id is short). */
  showLabel?: boolean;
  /** Override label text (defaults to `id`). */
  label?: string;
  /** Label offset from the point. */
  labelDx?: number;
  labelDy?: number;
};

export type GeoStrokeStyle = {
  stroke?: string;
  strokeWidth?: number;
  dashed?: boolean;
};

export type GeoFillStyle = {
  fill?: string;
  fillOpacity?: number;
};

export type GeoPrimitive =
  | ({
      kind: "point";
      /** Point id from `scene.points`. */
      pointId: string;
      r?: number;
      fill?: string;
    } & GeoStrokeStyle)
  | ({
      kind: "segment";
      from: string;
      to: string;
    } & GeoStrokeStyle)
  | ({
      kind: "line";
      /** Infinite line through these two points. */
      through: [string, string];
      /** How far to extend beyond the segment, in scene units (default: large). */
      extend?: number;
    } & GeoStrokeStyle)
  | ({
      kind: "ray";
      /** Origin point id. */
      origin: string;
      /** Point on the ray (direction). */
      through: string;
      extend?: number;
    } & GeoStrokeStyle)
  | ({
      kind: "circle";
      center: string;
      /** Point on the circle defining the radius, OR numeric radius. */
      through?: string;
      radius?: number;
    } & GeoStrokeStyle &
      GeoFillStyle)
  | ({
      kind: "polygon";
      /** Vertex point ids, in order. */
      vertices: string[];
      closed?: boolean;
    } & GeoStrokeStyle &
      GeoFillStyle)
  | ({
      kind: "angle";
      /** Vertex / summit. */
      at: string;
      /** First ray through this point. */
      from: string;
      /** Second ray through this point. */
      to: string;
      /** Arc radius in scene units. */
      radius?: number;
      /** Optional degree label, e.g. "90°". */
      measureLabel?: string;
      /** Draw a right-angle square instead of an arc when ~90°. */
      rightAngleMark?: boolean;
    } & GeoStrokeStyle &
      GeoFillStyle)
  | {
      kind: "label";
      text: string;
      x: number;
      y: number;
      anchor?: "start" | "middle" | "end";
      fill?: string;
      fontSize?: number;
    };

export type GeometryScene = {
  id: string;
  /** Accessible title for the figure. */
  title: string;
  width: number;
  height: number;
  points: GeoPoint[];
  primitives: GeoPrimitive[];
  /** Optional padding hint for viewBox (default 16). */
  padding?: number;
};
