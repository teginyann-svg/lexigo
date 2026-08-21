/**
 * QCM géométrie — Figures planes.
 * - `sectionGates` : 1 question par étape de cours (obligatoire pour débloquer la suite)
 * - `questions` : QCM de fin de leçon (définitions + formes)
 */

export type GeometryQuizKind = "definition" | "identify";

export type GeometryQuizChoice = {
  id: string;
  label: string;
};

export type GeometryQuizQuestion = {
  id: string;
  kind: GeometryQuizKind;
  prompt: string;
  /** Figure to show (surtout pour `identify`). */
  figureId?: string;
  choices: readonly GeometryQuizChoice[];
  correctChoiceId: string;
};

export type GeometryLessonQuiz = {
  lessonId: string;
  /** Une question par section, dans le même ordre que `geometryCourse`. */
  sectionGates: readonly GeometryQuizQuestion[];
  questions: readonly GeometryQuizQuestion[];
};

const QUIZZES: readonly GeometryLessonQuiz[] = [
  {
    lessonId: "point-droite-segment",
    sectionGates: [
      {
        id: "gate-pds-point",
        kind: "definition",
        prompt: "Un point, c’est…",
        choices: [
          { id: "a", label: "une position dans le plan" },
          { id: "b", label: "une droite illimitée" },
          { id: "c", label: "un segment de longueur nulle toujours" },
          { id: "d", label: "un angle de 0° uniquement" },
        ],
        correctChoiceId: "a",
      },
      {
        id: "gate-pds-line",
        kind: "definition",
        prompt: "Une droite est…",
        choices: [
          { id: "a", label: "limitée par deux points" },
          { id: "b", label: "illimitée dans les deux sens" },
          { id: "c", label: "toujours de longueur 1" },
          { id: "d", label: "une demi-droite avec deux origines" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "gate-pds-seg",
        kind: "definition",
        prompt: "Le segment [AB], c’est…",
        choices: [
          { id: "a", label: "la portion de droite limitée par A et B" },
          { id: "b", label: "une droite (AB) illimitée" },
          { id: "c", label: "une demi-droite d’origine B" },
          { id: "d", label: "le milieu de A seulement" },
        ],
        correctChoiceId: "a",
      },
      {
        id: "gate-pds-ray",
        kind: "definition",
        prompt: "La demi-droite [AB) a…",
        choices: [
          { id: "a", label: "deux extrémités A et B" },
          { id: "b", label: "une origine A, sans extrémité de l’autre côté" },
          { id: "c", label: "aucune origine" },
          { id: "d", label: "toujours la même longueur que (AB)" },
        ],
        correctChoiceId: "b",
      },
    ],
    questions: [
      {
        id: "pds-def-segment",
        kind: "definition",
        prompt: "Le segment [AB], c’est…",
        choices: [
          { id: "a", label: "la portion de droite limitée par A et B" },
          { id: "b", label: "une droite illimitée passant par A et B" },
          { id: "c", label: "une demi-droite d’origine A passant par B" },
          { id: "d", label: "un seul point entre A et B" },
        ],
        correctChoiceId: "a",
      },
      {
        id: "pds-def-ray",
        kind: "definition",
        prompt: "Une demi-droite [AB) a…",
        choices: [
          { id: "a", label: "deux extrémités A et B" },
          { id: "b", label: "une origine A, sans extrémité de l’autre côté" },
          { id: "c", label: "aucune origine" },
          { id: "d", label: "toujours la même longueur que [AB]" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "pds-id-line",
        kind: "identify",
        prompt: "Quelle figure est représentée ?",
        figureId: "fig-line",
        choices: [
          { id: "a", label: "Un segment [AB]" },
          { id: "b", label: "Une droite (AB)" },
          { id: "c", label: "Une demi-droite [AB)" },
          { id: "d", label: "Un seul point" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "pds-id-ray",
        kind: "identify",
        prompt: "Quelle figure est représentée ?",
        figureId: "fig-ray",
        choices: [
          { id: "a", label: "Une droite (AB)" },
          { id: "b", label: "Un segment [AB]" },
          { id: "c", label: "Une demi-droite [AB)" },
          { id: "d", label: "Un angle ∠AOB" },
        ],
        correctChoiceId: "c",
      },
    ],
  },
  {
    lessonId: "angles",
    sectionGates: [
      {
        id: "gate-ang-def",
        kind: "definition",
        prompt: "Un angle est formé par…",
        choices: [
          { id: "a", label: "trois points alignés" },
          { id: "b", label: "deux demi-droites de même origine" },
          { id: "c", label: "un segment et un cercle" },
          { id: "d", label: "quatre droites parallèles" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "gate-ang-mes",
        kind: "definition",
        prompt: "La mesure d’un angle s’exprime en…",
        choices: [
          { id: "a", label: "mètres" },
          { id: "b", label: "degrés (°)" },
          { id: "c", label: "grammes" },
          { id: "d", label: "litres" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "gate-ang-droit",
        kind: "definition",
        prompt: "Un angle droit mesure…",
        choices: [
          { id: "a", label: "45°" },
          { id: "b", label: "90°" },
          { id: "c", label: "180°" },
          { id: "d", label: "360°" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "gate-ang-comp",
        kind: "definition",
        prompt: "Deux angles complémentaires ont pour somme…",
        choices: [
          { id: "a", label: "45°" },
          { id: "b", label: "90°" },
          { id: "c", label: "180°" },
          { id: "d", label: "360°" },
        ],
        correctChoiceId: "b",
      },
    ],
    questions: [
      {
        id: "ang-def",
        kind: "definition",
        prompt: "Un angle est formé par…",
        choices: [
          { id: "a", label: "trois points alignés" },
          { id: "b", label: "deux demi-droites de même origine" },
          { id: "c", label: "un segment et un cercle" },
          { id: "d", label: "quatre droites parallèles" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "ang-def-droit",
        kind: "definition",
        prompt: "Un angle droit mesure…",
        choices: [
          { id: "a", label: "45°" },
          { id: "b", label: "90°" },
          { id: "c", label: "180°" },
          { id: "d", label: "360°" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "ang-def-comp",
        kind: "definition",
        prompt: "Deux angles complémentaires ont pour somme…",
        choices: [
          { id: "a", label: "45°" },
          { id: "b", label: "90°" },
          { id: "c", label: "180°" },
          { id: "d", label: "360°" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "ang-id-types",
        kind: "identify",
        prompt: "Sur cette figure, on distingue notamment un angle…",
        figureId: "fig-angle-types",
        choices: [
          { id: "a", label: "uniquement nul" },
          { id: "b", label: "aigu, droit et obtus" },
          { id: "c", label: "uniquement plat" },
          { id: "d", label: "uniquement rentrant" },
        ],
        correctChoiceId: "b",
      },
    ],
  },
  {
    lessonId: "triangles",
    sectionGates: [
      {
        id: "gate-tri-sum",
        kind: "definition",
        prompt: "La somme des angles d’un triangle vaut toujours…",
        choices: [
          { id: "a", label: "90°" },
          { id: "b", label: "180°" },
          { id: "c", label: "270°" },
          { id: "d", label: "360°" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "gate-tri-equi",
        kind: "definition",
        prompt: "Un triangle équilatéral a…",
        choices: [
          { id: "a", label: "trois côtés différents" },
          { id: "b", label: "exactement deux côtés égaux" },
          { id: "c", label: "trois côtés égaux" },
          { id: "d", label: "un seul angle obtus" },
        ],
        correctChoiceId: "c",
      },
      {
        id: "gate-tri-rect",
        kind: "definition",
        prompt: "Un triangle rectangle a…",
        choices: [
          { id: "a", label: "trois angles droits" },
          { id: "b", label: "un angle droit (90°)" },
          { id: "c", label: "aucun angle aigu" },
          { id: "d", label: "toujours des côtés égaux" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "gate-tri-ineq",
        kind: "definition",
        prompt: "Dans un triangle, chaque côté est…",
        choices: [
          { id: "a", label: "plus long que la somme des deux autres" },
          { id: "b", label: "plus court que la somme des deux autres" },
          { id: "c", label: "toujours égal aux deux autres" },
          { id: "d", label: "indépendant des autres côtés" },
        ],
        correctChoiceId: "b",
      },
    ],
    questions: [
      {
        id: "tri-def-sum",
        kind: "definition",
        prompt: "La somme des angles d’un triangle vaut toujours…",
        choices: [
          { id: "a", label: "90°" },
          { id: "b", label: "180°" },
          { id: "c", label: "270°" },
          { id: "d", label: "360°" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "tri-def-equi",
        kind: "definition",
        prompt: "Un triangle équilatéral a…",
        choices: [
          { id: "a", label: "trois côtés de longueurs différentes" },
          { id: "b", label: "exactement deux côtés égaux" },
          { id: "c", label: "trois côtés égaux" },
          { id: "d", label: "un seul angle droit" },
        ],
        correctChoiceId: "c",
      },
      {
        id: "tri-id-right",
        kind: "identify",
        prompt: "Quelle sorte de triangle est représentée ?",
        figureId: "fig-triangle-right",
        choices: [
          { id: "a", label: "Triangle rectangle" },
          { id: "b", label: "Triangle équilatéral" },
          { id: "c", label: "Triangle obtusangle uniquement" },
          { id: "d", label: "Ce n’est pas un triangle" },
        ],
        correctChoiceId: "a",
      },
      {
        id: "tri-id-sides",
        kind: "identify",
        prompt: "Cette figure illustre surtout la classification…",
        figureId: "fig-triangles-sides",
        choices: [
          { id: "a", label: "selon les angles uniquement" },
          { id: "b", label: "selon les côtés (scalène, isocèle, équilatéral)" },
          { id: "c", label: "des quadrilatères" },
          { id: "d", label: "des cercles inscrits" },
        ],
        correctChoiceId: "b",
      },
    ],
  },
  {
    lessonId: "quadrilateres",
    sectionGates: [
      {
        id: "gate-quad-def",
        kind: "definition",
        prompt: "Un quadrilatère est un polygone à…",
        choices: [
          { id: "a", label: "trois côtés" },
          { id: "b", label: "quatre côtés" },
          { id: "c", label: "cinq côtés" },
          { id: "d", label: "un seul côté" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "gate-quad-para",
        kind: "definition",
        prompt: "Un parallélogramme a…",
        choices: [
          { id: "a", label: "exactement un côté parallèle à un autre" },
          { id: "b", label: "ses côtés opposés parallèles deux à deux" },
          { id: "c", label: "toujours quatre angles droits" },
          { id: "d", label: "toujours quatre côtés égaux" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "gate-quad-carre",
        kind: "definition",
        prompt: "Un carré est…",
        choices: [
          { id: "a", label: "un trapèze quelconque" },
          { id: "b", label: "à la fois un rectangle et un losange" },
          { id: "c", label: "un triangle à quatre côtés" },
          { id: "d", label: "un cercle particulier" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "gate-quad-trap",
        kind: "definition",
        prompt: "Un trapèze a…",
        choices: [
          { id: "a", label: "aucun côté parallèle" },
          { id: "b", label: "au moins une paire de côtés parallèles" },
          { id: "c", label: "toujours quatre angles droits" },
          { id: "d", label: "trois côtés seulement" },
        ],
        correctChoiceId: "b",
      },
    ],
    questions: [
      {
        id: "quad-def-para",
        kind: "definition",
        prompt: "Un parallélogramme a…",
        choices: [
          { id: "a", label: "exactement un côté parallèle à un autre" },
          { id: "b", label: "ses côtés opposés parallèles deux à deux" },
          { id: "c", label: "toujours quatre angles droits" },
          { id: "d", label: "toujours quatre côtés égaux" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "quad-def-carre",
        kind: "definition",
        prompt: "Un carré est…",
        choices: [
          { id: "a", label: "un trapèze quelconque" },
          { id: "b", label: "à la fois un rectangle et un losange" },
          { id: "c", label: "un triangle à quatre côtés" },
          { id: "d", label: "un cercle particulier" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "quad-id-special",
        kind: "identify",
        prompt: "Cette figure présente notamment…",
        figureId: "fig-quad-special",
        choices: [
          { id: "a", label: "rectangle, losange et carré" },
          { id: "b", label: "uniquement des triangles" },
          { id: "c", label: "uniquement un cercle" },
          { id: "d", label: "uniquement un angle droit isolé" },
        ],
        correctChoiceId: "a",
      },
      {
        id: "quad-id-trap",
        kind: "identify",
        prompt: "Quelle figure est représentée ?",
        figureId: "fig-trapezoid",
        choices: [
          { id: "a", label: "Un triangle isocèle" },
          { id: "b", label: "Un trapèze" },
          { id: "c", label: "Un cercle" },
          { id: "d", label: "Un hexagone régulier" },
        ],
        correctChoiceId: "b",
      },
    ],
  },
  {
    lessonId: "cercle-disque",
    sectionGates: [
      {
        id: "gate-cir-cercle",
        kind: "definition",
        prompt: "Le cercle de centre O et de rayon r est…",
        choices: [
          { id: "a", label: "tous les points à une distance ≤ r de O" },
          { id: "b", label: "tous les points à la distance exacte r de O" },
          { id: "c", label: "le segment [OA] uniquement" },
          { id: "d", label: "un polygone à 360 côtés" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "gate-cir-disque",
        kind: "definition",
        prompt: "Le disque, c’est…",
        choices: [
          { id: "a", label: "le contour seulement (le cercle)" },
          { id: "b", label: "la portion de plan intérieure au cercle (distance ≤ r)" },
          { id: "c", label: "une corde du cercle" },
          { id: "d", label: "un diamètre sans centre" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "gate-cir-diam",
        kind: "definition",
        prompt: "Un diamètre mesure…",
        choices: [
          { id: "a", label: "la moitié du rayon" },
          { id: "b", label: "deux fois le rayon" },
          { id: "c", label: "toujours 90°" },
          { id: "d", label: "la même longueur qu’une corde quelconque" },
        ],
        correctChoiceId: "b",
      },
    ],
    questions: [
      {
        id: "cir-def-cercle",
        kind: "definition",
        prompt: "Le cercle de centre O et de rayon r est…",
        choices: [
          { id: "a", label: "tous les points à une distance ≤ r de O" },
          { id: "b", label: "tous les points à la distance exacte r de O" },
          { id: "c", label: "le segment [OA] uniquement" },
          { id: "d", label: "un polygone à 360 côtés" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "cir-def-disque",
        kind: "definition",
        prompt: "Le disque, c’est…",
        choices: [
          { id: "a", label: "le contour seulement (le cercle)" },
          { id: "b", label: "la portion de plan intérieure au cercle (distance ≤ r)" },
          { id: "c", label: "une corde du cercle" },
          { id: "d", label: "un diamètre sans centre" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "cir-def-diam",
        kind: "definition",
        prompt: "Un diamètre mesure…",
        choices: [
          { id: "a", label: "la moitié du rayon" },
          { id: "b", label: "deux fois le rayon" },
          { id: "c", label: "toujours 90°" },
          { id: "d", label: "la même longueur qu’une corde quelconque" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "cir-id-vocab",
        kind: "identify",
        prompt: "Cette figure illustre le vocabulaire du…",
        figureId: "fig-circle-vocab",
        choices: [
          { id: "a", label: "triangle rectangle" },
          { id: "b", label: "cercle (rayon, diamètre, centre…)" },
          { id: "c", label: "parallélogramme" },
          { id: "d", label: "pentagone irrégulier" },
        ],
        correctChoiceId: "b",
      },
    ],
  },
  {
    lessonId: "polygones",
    sectionGates: [
      {
        id: "gate-pol-def",
        kind: "definition",
        prompt: "Un polygone est…",
        choices: [
          { id: "a", label: "une figure fermée formée de segments (côtés)" },
          { id: "b", label: "toujours un cercle" },
          { id: "c", label: "un seul segment de droite" },
          { id: "d", label: "un angle sans sommets" },
        ],
        correctChoiceId: "a",
      },
      {
        id: "gate-pol-conv",
        kind: "definition",
        prompt: "Dans un polygone convexe, chaque angle intérieur…",
        choices: [
          { id: "a", label: "mesure plus de 180°" },
          { id: "b", label: "mesure moins de 180°" },
          { id: "c", label: "vaut toujours 90°" },
          { id: "d", label: "n’existe pas" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "gate-pol-reg",
        kind: "definition",
        prompt: "Un polygone régulier a…",
        choices: [
          { id: "a", label: "des côtés tous différents" },
          { id: "b", label: "tous ses côtés égaux et tous ses angles égaux" },
          { id: "c", label: "exactement un angle droit" },
          { id: "d", label: "toujours 3 côtés" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "gate-pol-sum",
        kind: "definition",
        prompt: "La somme des angles intérieurs d’un polygone convexe à n côtés vaut…",
        choices: [
          { id: "a", label: "n × 90°" },
          { id: "b", label: "(n − 2) × 180°" },
          { id: "c", label: "n × 180°" },
          { id: "d", label: "360° toujours" },
        ],
        correctChoiceId: "b",
      },
    ],
    questions: [
      {
        id: "pol-def",
        kind: "definition",
        prompt: "Un polygone est…",
        choices: [
          { id: "a", label: "une figure fermée formée de segments (côtés)" },
          { id: "b", label: "toujours un cercle" },
          { id: "c", label: "un seul segment de droite" },
          { id: "d", label: "un angle sans sommets" },
        ],
        correctChoiceId: "a",
      },
      {
        id: "pol-def-reg",
        kind: "definition",
        prompt: "Un polygone régulier a…",
        choices: [
          { id: "a", label: "des côtés tous différents" },
          { id: "b", label: "tous ses côtés égaux et tous ses angles égaux" },
          { id: "c", label: "exactement un angle droit" },
          { id: "d", label: "toujours 3 côtés" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "pol-def-sum",
        kind: "definition",
        prompt: "La somme des angles intérieurs d’un polygone convexe à n côtés vaut…",
        choices: [
          { id: "a", label: "n × 90°" },
          { id: "b", label: "(n − 2) × 180°" },
          { id: "c", label: "n × 180°" },
          { id: "d", label: "360° toujours" },
        ],
        correctChoiceId: "b",
      },
      {
        id: "pol-id-reg",
        kind: "identify",
        prompt: "Quelle figure est représentée ?",
        figureId: "fig-regular-polygons",
        choices: [
          { id: "a", label: "Des polygones réguliers inscrits dans un cercle" },
          { id: "b", label: "Un seul segment" },
          { id: "c", label: "Un angle plat" },
          { id: "d", label: "Un trapèze quelconque" },
        ],
        correctChoiceId: "a",
      },
    ],
  },
];

export function getGeometryLessonQuiz(lessonId: string): GeometryLessonQuiz | undefined {
  return QUIZZES.find((q) => q.lessonId === lessonId);
}

export function getGeometrySectionGate(
  lessonId: string,
  sectionIndex: number,
): GeometryQuizQuestion | undefined {
  const quiz = getGeometryLessonQuiz(lessonId);
  return quiz?.sectionGates[sectionIndex];
}
