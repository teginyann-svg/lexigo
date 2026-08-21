/**
 * Curriculum Géométrie — chapitres et leçons (cours).
 * Disponible 6ème–11ème (révision / socle commun).
 */

export type GeometryLessonSection = {
  title: string;
  /** One idea per paragraph. */
  body: string[];
  bullets?: string[];
  /** Optional SVG figure id from `figuresPlanesFigures`. */
  figureId?: string;
};

export type GeometryLesson = {
  id: string;
  title: string;
  summary: string;
  sections: GeometryLessonSection[];
};

export type GeometryChapter = {
  id: string;
  label: string;
  subtitle: string;
  lessons: readonly GeometryLesson[];
};

export const FIGURES_PLANES_CHAPTER_ID = "figures-planes" as const;

/** Chapitre 1 — Figures géométriques planes (cours). */
export const FIGURES_PLANES_LESSONS: readonly GeometryLesson[] = [
  {
    id: "point-droite-segment",
    title: "Point, droite, segment, demi-droite",
    summary: "Les objets de base du plan : comment les nommer et les distinguer.",
    sections: [
      {
        title: "Le point",
        body: [
          "Un point est une position dans le plan. On le note en général avec une majuscule : A, B, C…",
          "Deux points distincts déterminent une unique droite.",
        ],
        figureId: "fig-point",
      },
      {
        title: "La droite",
        body: [
          "Une droite est illimitée dans les deux sens. On la note souvent (AB) ou (d).",
          "Par un point passe une infinité de droites ; par deux points distincts, une seule.",
        ],
        figureId: "fig-line",
      },
      {
        title: "Le segment",
        body: [
          "Le segment [AB] est la portion de droite limitée par les points A et B (inclus).",
          "Sa longueur se note AB. Le milieu de [AB] est le point M tel que AM = MB.",
        ],
        figureId: "fig-segment",
      },
      {
        title: "La demi-droite",
        body: [
          "La demi-droite [AB) part de A et passe par B, puis se prolonge au-delà de B sans s’arrêter.",
          "Elle a une origine (A) mais pas d’extrémité de l’autre côté.",
        ],
        bullets: [
          "Point : position (A)",
          "Droite : (AB) — illimitée",
          "Segment : [AB] — limité",
          "Demi-droite : [AB) — une origine",
        ],
        figureId: "fig-ray",
      },
    ],
  },
  {
    id: "angles",
    title: "Les angles",
    summary: "Définition, notation et principaux types d’angles dans le plan.",
    sections: [
      {
        title: "Qu’est-ce qu’un angle ?",
        body: [
          "Un angle est formé par deux demi-droites de même origine (le sommet).",
          "On note souvent ∠AOB ou Â l’angle de sommet A, ou encore ∠BAC.",
        ],
        figureId: "fig-angle-def",
      },
      {
        title: "Mesure",
        body: [
          "La mesure d’un angle s’exprime en degrés (°). Un tour complet mesure 360°.",
          "On utilise le rapporteur pour mesurer ou construire un angle donné.",
        ],
      },
      {
        title: "Types d’angles",
        body: ["Selon la mesure, on distingue plusieurs familles d’angles."],
        bullets: [
          "Angle nul : 0°",
          "Angle aigu : entre 0° et 90° (non inclus)",
          "Angle droit : 90°",
          "Angle obtus : entre 90° et 180° (non inclus)",
          "Angle plat : 180°",
          "Angle rentrant : entre 180° et 360°",
        ],
        figureId: "fig-angle-types",
      },
      {
        title: "Angles complémentaires et supplémentaires",
        body: [
          "Deux angles sont complémentaires si la somme de leurs mesures vaut 90°.",
          "Deux angles sont supplémentaires si la somme de leurs mesures vaut 180°.",
        ],
        figureId: "fig-angle-comp-sup",
      },
    ],
  },
  {
    id: "triangles",
    title: "Les triangles",
    summary: "Classification selon les côtés et selon les angles ; propriétés utiles.",
    sections: [
      {
        title: "Définition",
        body: [
          "Un triangle est un polygone à trois côtés. Ses sommets se notent en général A, B, C ; on écrit △ABC.",
          "La somme des mesures des angles d’un triangle est toujours 180°.",
        ],
        figureId: "fig-triangle",
      },
      {
        title: "Selon les côtés",
        body: ["On classe les triangles d’après les longueurs de leurs côtés."],
        bullets: [
          "Scalène : trois côtés de longueurs différentes",
          "Isocèle : au moins deux côtés égaux (les angles à la base sont égaux)",
          "Équilatéral : trois côtés égaux (trois angles de 60°)",
        ],
        figureId: "fig-triangles-sides",
      },
      {
        title: "Selon les angles",
        body: ["On peut aussi classer selon la nature des angles."],
        bullets: [
          "Triangle rectangle : un angle droit (90°)",
          "Triangle acutangle : trois angles aigus",
          "Triangle obtusangle : un angle obtus",
        ],
        figureId: "fig-triangle-right",
      },
      {
        title: "Inégalité triangulaire",
        body: [
          "Dans tout triangle, chaque côté est plus court que la somme des deux autres.",
          "Sinon, les trois segments ne peuvent pas « se fermer » en triangle.",
        ],
      },
    ],
  },
  {
    id: "quadrilateres",
    title: "Les quadrilatères",
    summary: "Parallélogramme, rectangle, losange, carré, trapèze — propriétés à retenir.",
    sections: [
      {
        title: "Définition",
        body: [
          "Un quadrilatère est un polygone à quatre côtés. La somme des angles intérieurs vaut 360°.",
        ],
      },
      {
        title: "Parallélogramme",
        body: [
          "Un parallélogramme a ses côtés opposés parallèles deux à deux.",
          "Conséquences utiles : côtés opposés égaux, angles opposés égaux, diagonales qui se coupent en leur milieu.",
        ],
        figureId: "fig-parallelogram",
      },
      {
        title: "Rectangle, losange, carré",
        body: [
          "Ce sont des parallélogrammes particuliers avec des propriétés supplémentaires.",
        ],
        bullets: [
          "Rectangle : quatre angles droits ; diagonales égales",
          "Losange : quatre côtés égaux ; diagonales perpendiculaires",
          "Carré : à la fois rectangle et losange",
        ],
        figureId: "fig-quad-special",
      },
      {
        title: "Trapèze",
        body: [
          "Un trapèze a au moins une paire de côtés parallèles (les bases).",
          "Un trapèze isocèle a les côtés non parallèles égaux ; ses angles de base sont égaux.",
        ],
        figureId: "fig-trapezoid",
      },
    ],
  },
  {
    id: "cercle-disque",
    title: "Cercle et disque",
    summary: "Centre, rayon, diamètre, corde ; vocabulaire du cercle dans le plan.",
    sections: [
      {
        title: "Cercle",
        body: [
          "Le cercle de centre O et de rayon r est l’ensemble des points du plan situés à la distance r de O.",
          "On le note souvent C(O, r).",
        ],
        figureId: "fig-circle",
      },
      {
        title: "Disque",
        body: [
          "Le disque est la portion de plan intérieure au cercle (points à une distance ≤ r de O).",
          "Le cercle est le « contour » ; le disque est la « surface ».",
        ],
        figureId: "fig-disk",
      },
      {
        title: "Vocabulaire",
        body: ["Quelques termes fréquents."],
        bullets: [
          "Rayon : segment [OA] avec A sur le cercle (longueur r)",
          "Diamètre : corde passant par le centre (longueur 2r)",
          "Corde : segment joignant deux points du cercle",
          "Arc : portion de cercle entre deux points",
        ],
        figureId: "fig-circle-vocab",
      },
    ],
  },
  {
    id: "polygones",
    title: "Polygones",
    summary: "Polygones convexes, réguliers ; lien avec triangles et quadrilatères.",
    sections: [
      {
        title: "Définition",
        body: [
          "Un polygone est une figure fermée formée de segments de droite (les côtés) qui se rejoignent aux sommets.",
          "On parle de polygone à n côtés (triangle n = 3, quadrilatère n = 4, pentagone n = 5, etc.).",
        ],
        figureId: "fig-polygon",
      },
      {
        title: "Convexe",
        body: [
          "Dans un polygone convexe, chaque angle intérieur mesure moins de 180°, et le segment joignant deux points intérieurs reste à l’intérieur.",
          "En collège, on travaille surtout avec des polygones convexes.",
        ],
      },
      {
        title: "Polygone régulier",
        body: [
          "Un polygone régulier a tous ses côtés égaux et tous ses angles égaux.",
          "Il s’inscrit dans un cercle (sommets sur un même cercle) et on peut lui associer un centre.",
        ],
        bullets: [
          "Triangle équilatéral : polygone régulier à 3 côtés",
          "Carré : polygone régulier à 4 côtés",
          "Pentagone, hexagone réguliers : 5 et 6 côtés",
        ],
        figureId: "fig-regular-polygons",
      },
      {
        title: "Somme des angles intérieurs",
        body: [
          "Pour un polygone convexe à n côtés, la somme des angles intérieurs vaut (n − 2) × 180°.",
          "Exemple : pentagone → (5 − 2) × 180° = 540°.",
        ],
      },
    ],
  },
];

export const GEOMETRY_CHAPTERS: readonly GeometryChapter[] = [
  {
    id: FIGURES_PLANES_CHAPTER_ID,
    label: "Figures géométriques planes",
    subtitle: "Point, angles, triangles, quadrilatères, cercle, polygones",
    lessons: FIGURES_PLANES_LESSONS,
  },
] as const;

export function getGeometryChapter(chapterId: string): GeometryChapter | undefined {
  return GEOMETRY_CHAPTERS.find((c) => c.id === chapterId);
}

export function getGeometryLesson(
  chapterId: string,
  lessonId: string,
): GeometryLesson | undefined {
  const chapter = getGeometryChapter(chapterId);
  return chapter?.lessons.find((l) => l.id === lessonId);
}

export function listGeometryChapters(): readonly GeometryChapter[] {
  return GEOMETRY_CHAPTERS;
}
