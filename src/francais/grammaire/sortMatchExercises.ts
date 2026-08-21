/**
 * Exercices Grammaire — ranger / relier (glisser-déposer).
 * Classes de mots variables et invariables.
 */

import type { WordClassId } from "./wordClassColors";

export type SortMatchLabelPart = {
  text: string;
  /** Marque d’accord affichée en rouge. */
  accent?: boolean;
};

/** Accord grammatical (déterminants, etc.). `n` = genre non marqué / indifférent. */
export type SortMatchAgreement = {
  genre: "m" | "f" | "n";
  nombre: "s" | "p";
};

export type SortMatchChip = {
  id: string;
  /** Texte simple (si pas de `parts`). */
  label: string;
  /** Découpage pour mettre des marques d’accord en rouge. */
  parts?: readonly SortMatchLabelPart[];
  /** Mode `bins` : bac correct. */
  correctBinId?: string;
  /** Couleur pastel de la classe (sinon `wordClass` de l’écran). */
  wordClass?: WordClassId;
  /** Pour correction souple (ex. déterminants). */
  agreement?: SortMatchAgreement;
};

export type SortMatchBin = {
  id: string;
  label: string;
};

export type SortMatchSlot = {
  id: string;
  /** Texte fixe à côté du dépôt (nom, etc.). */
  anchor: string;
  correctChipId: string;
  /** Si présent : tout chip au même genre/nombre est accepté. */
  agreement?: SortMatchAgreement;
  /**
   * Position de l’étiquette par rapport au nom.
   * `before` (défaut) = à gauche ; `after` = à droite (ex. adjectif épithète).
   */
  chipSide?: "before" | "after";
  /** Phrase de contexte (mode `table`, colonne « Phrase »). */
  context?: string;
};

export type SortMatchScreen = {
  id: string;
  prompt: string;
  mode: "bins" | "pair" | "table";
  chips: readonly SortMatchChip[];
  bins?: readonly SortMatchBin[];
  slots?: readonly SortMatchSlot[];
  /** Phrases de contexte (ex. exercice pronoms). */
  contextLines?: readonly string[];
  /** Mode `table` : colonne 1 = ancre, colonne 2 = dépôt. */
  tableRows?: readonly SortMatchSlot[];
  /** Libellés de colonnes (mode `table`). */
  tableHeaders?: { context?: string; anchor: string; chip: string };
  /** Classe des chips de cet écran (couleur pastel). */
  wordClass?: WordClassId;
};

export type SortMatchQuiz = {
  id: string;
  lessonId: string;
  title: string;
  intro: string;
  screens: readonly SortMatchScreen[];
};

/** Placement : chipId → binId | slotId */
export type SortMatchPlacement = Record<string, string>;

const LESSON_VARIABLES = "mots-variables";
const LESSON_INVARIABLES = "mots-invariables";
const LESSON_GROUPES = "groupes-mots";

/** Exercice 2 — Groupes de mots : repérer le GN. */
export const GROUPES_GN_SORT: SortMatchQuiz = {
  id: "groupes-gn",
  lessonId: LESSON_GROUPES,
  title: "Exercice 2 : le groupe nominal",
  intro:
    "Glisse chaque groupe dans le bon bac : groupe nominal ou autre type de groupe.",
  screens: [
    {
      id: "gn-bins",
      prompt: "Quels groupes sont des groupes nominaux (GN) ?",
      mode: "bins",
      bins: [
        { id: "gn", label: "Groupe nominal" },
        { id: "autre", label: "Autre groupe" },
      ],
      chips: [
        { id: "gn-petit-carnet", label: "un petit carnet", correctBinId: "gn" },
        { id: "gn-velo-lina", label: "le vélo de Lina", correctBinId: "gn" },
        { id: "gn-eleve", label: "une élève qui court vite", correctBinId: "gn" },
        { id: "gn-range", label: "a rangé sa chambre", correctBinId: "autre" },
        { id: "gn-tres-fier", label: "très fier", correctBinId: "autre" },
        { id: "gn-heureusement", label: "fort heureusement", correctBinId: "autre" },
      ],
    },
  ],
};

/** Exercice 3 — Groupe adjectival. */
export const GROUPES_GADJ_SORT: SortMatchQuiz = {
  id: "groupes-gadj",
  lessonId: LESSON_GROUPES,
  title: "Exercice 3 : le groupe adjectival",
  intro:
    "Glisse chaque groupe dans le bon bac : groupe adjectival ou autre type de groupe.",
  screens: [
    {
      id: "gadj-bins",
      prompt: "Quels groupes sont des groupes adjectivaux ?",
      mode: "bins",
      bins: [
        { id: "gadj", label: "Groupe adjectival" },
        { id: "autre", label: "Autre groupe" },
      ],
      chips: [
        { id: "ga-tres-fier", label: "très fier", correctBinId: "gadj" },
        { id: "ga-fier-resultat", label: "fier de son résultat", correctBinId: "gadj" },
        { id: "ga-content", label: "content que tu viennes", correctBinId: "gadj" },
        { id: "ga-grand-velo", label: "un grand vélo", correctBinId: "autre" },
        { id: "ga-ouvert", label: "a ouvert la porte", correctBinId: "autre" },
        { id: "ga-heureusement", label: "fort heureusement", correctBinId: "autre" },
      ],
    },
  ],
};

/** Exercice 4 — Groupe verbal. */
export const GROUPES_GV_SORT: SortMatchQuiz = {
  id: "groupes-gv",
  lessonId: LESSON_GROUPES,
  title: "Exercice 4 : le groupe verbal",
  intro:
    "Glisse chaque groupe dans le bon bac : groupe verbal ou autre type de groupe.",
  screens: [
    {
      id: "gv-bins",
      prompt: "Quels groupes sont des groupes verbaux ?",
      mode: "bins",
      bins: [
        { id: "gv", label: "Groupe verbal" },
        { id: "autre", label: "Autre groupe" },
      ],
      chips: [
        { id: "gv-range", label: "a rangé sa chambre", correctBinId: "gv" },
        { id: "gv-ouvert", label: "a ouvert la porte", correctBinId: "gv" },
        { id: "gv-lit", label: "lit un roman", correctBinId: "gv" },
        { id: "gv-carnet", label: "un petit carnet", correctBinId: "autre" },
        { id: "gv-fier", label: "très fier", correctBinId: "autre" },
        { id: "gv-pres", label: "près de la fenêtre", correctBinId: "autre" },
      ],
    },
  ],
};

/** Exercice 5 — Groupe adverbial. */
export const GROUPES_GADV_SORT: SortMatchQuiz = {
  id: "groupes-gadv",
  lessonId: LESSON_GROUPES,
  title: "Exercice 5 : le groupe adverbial",
  intro:
    "Glisse chaque groupe dans le bon bac : groupe adverbial ou autre type de groupe.",
  screens: [
    {
      id: "gadv-bins",
      prompt: "Quels groupes sont des groupes adverbiaux ?",
      mode: "bins",
      bins: [
        { id: "gadv", label: "Groupe adverbial" },
        { id: "autre", label: "Autre groupe" },
      ],
      chips: [
        { id: "gadv-fort", label: "fort heureusement", correctBinId: "gadv" },
        { id: "gadv-equipe", label: "heureusement pour cette équipe", correctBinId: "gadv" },
        { id: "gadv-revise", label: "heureusement que j’ai révisé", correctBinId: "gadv" },
        { id: "gadv-carnet", label: "un petit carnet", correctBinId: "autre" },
        { id: "gadv-fier", label: "très fier", correctBinId: "autre" },
        { id: "gadv-range", label: "a rangé sa chambre", correctBinId: "autre" },
      ],
    },
  ],
};

/** Exercice 6 — Groupes prépositionnels. */
export const GROUPES_PREP_SORT: SortMatchQuiz = {
  id: "groupes-prep",
  lessonId: LESSON_GROUPES,
  title: "Exercice 6 : les groupes prépositionnels",
  intro:
    "Glisse chaque groupe dans le bon bac : nominal prépositionnel, infinitif prépositionnel, ou autre.",
  screens: [
    {
      id: "prep-bins",
      prompt: "Classe ces groupes prépositionnels (ou « autre » s’ils n’en sont pas).",
      mode: "bins",
      bins: [
        { id: "gnp", label: "Groupe nominal prépositionnel" },
        { id: "gip", label: "Groupe infinitif prépositionnel" },
        { id: "autre", label: "Autre groupe" },
      ],
      chips: [
        { id: "gp-pres", label: "près de la fenêtre", correctBinId: "gnp" },
        { id: "gp-matin", label: "par un matin frais", correctBinId: "gnp" },
        { id: "gp-venir", label: "de venir", correctBinId: "gip" },
        { id: "gp-travailler", label: "à travailler", correctBinId: "gip" },
        { id: "gp-velo", label: "un grand vélo", correctBinId: "autre" },
        { id: "gp-range", label: "a rangé sa chambre", correctBinId: "autre" },
      ],
    },
  ],
};

/** Exercice 2 — Noms : genre puis concret / abstrait (2 écrans). */
export const NOMS_GENRE_NATURE_SORT: SortMatchQuiz = {
  id: "noms-genre-nature",
  lessonId: LESSON_VARIABLES,
  title: "Exercice 2 : ranger les noms",
  intro:
    "Glisse chaque nom dans le bon bac. Écran 1 : masculin / féminin. Écran 2 : concret / abstrait.",
  screens: [
    {
      id: "genre",
      prompt: "Range ces noms selon le genre : masculin ou féminin.",
      mode: "bins",
      wordClass: "nom",
      bins: [
        { id: "masc", label: "Masculin" },
        { id: "fem", label: "Féminin" },
      ],
      chips: [
        { id: "g-cartable", label: "cartable", correctBinId: "masc" },
        { id: "g-ecole", label: "école", correctBinId: "fem" },
        { id: "g-velo", label: "vélo", correctBinId: "masc" },
        { id: "g-joie", label: "joie", correctBinId: "fem" },
        { id: "g-stade", label: "stade", correctBinId: "masc" },
        { id: "g-fenetre", label: "fenêtre", correctBinId: "fem" },
      ],
    },
    {
      id: "nature",
      prompt: "Range ces noms selon qu’ils désignent une réalité concrète ou abstraite.",
      mode: "bins",
      wordClass: "nom",
      bins: [
        { id: "concret", label: "Concret" },
        { id: "abstrait", label: "Abstrait" },
      ],
      chips: [
        { id: "n-ballon", label: "ballon", correctBinId: "concret" },
        { id: "n-courage", label: "courage", correctBinId: "abstrait" },
        { id: "n-cahier", label: "cahier", correctBinId: "concret" },
        { id: "n-liberte", label: "liberté", correctBinId: "abstrait" },
        { id: "n-pomme", label: "pomme", correctBinId: "concret" },
        { id: "n-peur", label: "peur", correctBinId: "abstrait" },
      ],
    },
  ],
};

/** Exercice 3 — Relier déterminants et noms. */
export const DETERMINANTS_PAIR: SortMatchQuiz = {
  id: "determinants-noms",
  lessonId: LESSON_VARIABLES,
  title: "Exercice 3 : relier les déterminants",
  intro:
    "Glisse un déterminant devant chaque nom. Si le genre et le nombre sont justes, c’est accepté.",
  screens: [
    {
      id: "det-pair",
      prompt: "Place devant chaque nom un déterminant qui s’accorde (genre et nombre).",
      mode: "pair",
      wordClass: "determinant",
      chips: [
        { id: "d-cette", label: "cette", agreement: { genre: "f", nombre: "s" } },
        { id: "d-mes", label: "mes", agreement: { genre: "n", nombre: "p" } },
        { id: "d-un", label: "un", agreement: { genre: "m", nombre: "s" } },
        { id: "d-les", label: "les", agreement: { genre: "n", nombre: "p" } },
        { id: "d-trois", label: "trois", agreement: { genre: "n", nombre: "p" } },
        { id: "d-son", label: "son", agreement: { genre: "m", nombre: "s" } },
      ],
      slots: [
        {
          id: "s-eleve",
          anchor: "élève",
          correctChipId: "d-cette",
          agreement: { genre: "f", nombre: "s" },
        },
        {
          id: "s-livres",
          anchor: "livres",
          correctChipId: "d-mes",
          agreement: { genre: "n", nombre: "p" },
        },
        {
          id: "s-parc",
          anchor: "parc",
          correctChipId: "d-un",
          agreement: { genre: "m", nombre: "s" },
        },
        {
          id: "s-salles",
          anchor: "salles",
          correctChipId: "d-les",
          agreement: { genre: "n", nombre: "p" },
        },
        {
          id: "s-ballons",
          anchor: "ballons",
          correctChipId: "d-trois",
          agreement: { genre: "n", nombre: "p" },
        },
        {
          id: "s-cartable",
          anchor: "cartable",
          correctChipId: "d-son",
          agreement: { genre: "m", nombre: "s" },
        },
      ],
    },
  ],
};

/** Exercice 4 — Relier adjectifs et noms (marques d’accord en rouge). */
export const ADJECTIFS_PAIR: SortMatchQuiz = {
  id: "adjectifs-noms",
  lessonId: LESSON_VARIABLES,
  title: "Exercice 4 : relier les adjectifs",
  intro:
    "Glisse chaque adjectif vers le nom auquel il correspond (parfois avant, parfois après). Les marques d’accord sont en rouge.",
  screens: [
    {
      id: "adj-pair",
      prompt: "Associe chaque adjectif au bon nom (avant ou après le nom).",
      mode: "pair",
      wordClass: "adjectif",
      chips: [
        {
          id: "a-grande",
          label: "grande",
          parts: [{ text: "grand" }, { text: "e", accent: true }],
        },
        {
          id: "a-petits",
          label: "petits",
          parts: [{ text: "petit" }, { text: "s", accent: true }],
        },
        {
          id: "a-bleue",
          label: "bleue",
          parts: [{ text: "bleu" }, { text: "e", accent: true }],
        },
        {
          id: "a-rapides",
          label: "rapides",
          parts: [{ text: "rapide" }, { text: "s", accent: true }],
        },
        {
          id: "a-joyeuse",
          label: "joyeuse",
          parts: [{ text: "joyeus" }, { text: "e", accent: true }],
        },
        {
          id: "a-fort",
          label: "fort",
          parts: [{ text: "fort" }],
        },
      ],
      slots: [
        {
          id: "sa-salle",
          anchor: "salle",
          correctChipId: "a-grande",
          chipSide: "before",
        },
        {
          id: "sa-chiens",
          anchor: "chiens",
          correctChipId: "a-petits",
          chipSide: "before",
        },
        {
          id: "sa-veste",
          anchor: "veste",
          correctChipId: "a-bleue",
          chipSide: "after",
        },
        {
          id: "sa-trains",
          anchor: "trains",
          correctChipId: "a-rapides",
          chipSide: "after",
        },
        {
          id: "sa-equipe",
          anchor: "équipe",
          correctChipId: "a-joyeuse",
          chipSide: "before",
        },
        {
          id: "sa-vent",
          anchor: "vent",
          correctChipId: "a-fort",
          chipSide: "after",
        },
      ],
    },
  ],
};

/** Exercice 5 — Verbes d’état / d’action. */
export const VERBES_ETAT_ACTION: SortMatchQuiz = {
  id: "verbes-etat-action",
  lessonId: LESSON_VARIABLES,
  title: "Exercice 5 : verbes d’état ou d’action",
  intro: "Glisse chaque verbe dans le bac « état » ou « action ».",
  screens: [
    {
      id: "verbes",
      prompt: "Range les verbes selon qu’ils expriment un état ou une action.",
      mode: "bins",
      wordClass: "verbe",
      bins: [
        { id: "etat", label: "Verbe d’état" },
        { id: "action", label: "Verbe d’action" },
      ],
      chips: [
        { id: "v-est", label: "est", correctBinId: "etat" },
        { id: "v-court", label: "court", correctBinId: "action" },
        { id: "v-semble", label: "semble", correctBinId: "etat" },
        { id: "v-ouvre", label: "ouvre", correctBinId: "action" },
        { id: "v-devient", label: "devient", correctBinId: "etat" },
        { id: "v-ecrit", label: "écrit", correctBinId: "action" },
      ],
    },
  ],
};

/** Exercice 6 — Pronoms et antécédents. */
export const PRONOMS_TABLE: SortMatchQuiz = {
  id: "pronoms-antecedents",
  lessonId: LESSON_VARIABLES,
  title: "Exercice 6 : pronoms et antécédents",
  intro:
    "Lis les phrases, puis glisse chaque pronom en regard du nom qu’il reprend.",
  screens: [
    {
      id: "pronoms",
      prompt: "Place chaque pronom devant le nom qu’il remplace.",
      mode: "table",
      wordClass: "pronom",
      chips: [
        { id: "p-elle-lea", label: "Elle" },
        { id: "p-ils", label: "Ils" },
        { id: "p-le", label: "le" },
        { id: "p-l", label: "l’" },
      ],
      tableRows: [
        {
          id: "t-lea",
          context: "Léa range son cartable. Elle est pressée.",
          anchor: "Léa",
          correctChipId: "p-elle-lea",
        },
        {
          id: "t-eleves",
          context: "Les élèves écoutent. Ils prennent des notes.",
          anchor: "Les élèves",
          correctChipId: "p-ils",
        },
        {
          id: "t-ballon",
          context: "Le ballon roule. Noah le rattrape.",
          anchor: "Le ballon",
          correctChipId: "p-le",
        },
        {
          id: "t-roman",
          context: "Maya lit un roman. Elle l’aime beaucoup.",
          anchor: "un roman",
          correctChipId: "p-l",
        },
      ],
      tableHeaders: { context: "Phrase", anchor: "Nom", chip: "Pronom" },
    },
  ],
};

/** Exercice 2 (invariables) — Adverbes : manière / intensité, puis temps / lieu. */
export const ADVERBES_SORT: SortMatchQuiz = {
  id: "adverbes-ranger",
  lessonId: LESSON_INVARIABLES,
  title: "Exercice 2 : ranger les adverbes",
  intro:
    "Glisse chaque adverbe dans le bon bac. Écran 1 : manière / intensité. Écran 2 : temps / lieu.",
  screens: [
    {
      id: "adv-maniere",
      prompt: "Range ces adverbes : manière ou intensité ?",
      mode: "bins",
      wordClass: "adverbe",
      bins: [
        { id: "maniere", label: "Manière" },
        { id: "intensite", label: "Intensité" },
      ],
      chips: [
        { id: "a-vite", label: "vite", correctBinId: "maniere" },
        { id: "a-tres", label: "très", correctBinId: "intensite" },
        { id: "a-lentement", label: "lentement", correctBinId: "maniere" },
        { id: "a-trop", label: "trop", correctBinId: "intensite" },
        { id: "a-bien", label: "bien", correctBinId: "maniere" },
        { id: "a-assez", label: "assez", correctBinId: "intensite" },
      ],
    },
    {
      id: "adv-temps-lieu",
      prompt: "Range ces adverbes : temps ou lieu ?",
      mode: "bins",
      wordClass: "adverbe",
      bins: [
        { id: "temps", label: "Temps" },
        { id: "lieu", label: "Lieu" },
      ],
      chips: [
        { id: "a-puis", label: "puis", correctBinId: "temps" },
        { id: "a-ici", label: "ici", correctBinId: "lieu" },
        { id: "a-aussitot", label: "aussitôt", correctBinId: "temps" },
        { id: "a-dehors", label: "dehors", correctBinId: "lieu" },
        { id: "a-demain", label: "demain", correctBinId: "temps" },
        { id: "a-partout", label: "partout", correctBinId: "lieu" },
      ],
    },
  ],
};

/** Exercice 3 (invariables) — Relier prépositions et groupes. */
export const PREPOSITIONS_PAIR: SortMatchQuiz = {
  id: "prepositions-groupes",
  lessonId: LESSON_INVARIABLES,
  title: "Exercice 3 : relier les prépositions",
  intro: "Glisse la bonne préposition devant chaque groupe de mots.",
  screens: [
    {
      id: "prep-pair",
      prompt: "Place devant chaque groupe la préposition qui convient.",
      mode: "pair",
      wordClass: "preposition",
      chips: [
        { id: "pr-dans", label: "dans" },
        { id: "pr-sur", label: "sur" },
        { id: "pr-avec", label: "avec" },
        { id: "pr-sans", label: "sans" },
        { id: "pr-pour", label: "pour" },
        { id: "pr-chez", label: "chez" },
      ],
      slots: [
        { id: "s-jardin", anchor: "le jardin", correctChipId: "pr-dans" },
        { id: "s-table", anchor: "la table", correctChipId: "pr-sur" },
        { id: "s-maya", anchor: "Maya", correctChipId: "pr-avec" },
        { id: "s-bruit", anchor: "bruit", correctChipId: "pr-sans" },
        { id: "s-reussir", anchor: "réussir", correctChipId: "pr-pour" },
        { id: "s-medecin", anchor: "le médecin", correctChipId: "pr-chez" },
      ],
    },
  ],
};

/** Exercice 4 (invariables) — Conjonctions : coordination / subordination. */
export const CONJONCTIONS_SORT: SortMatchQuiz = {
  id: "conjonctions-ranger",
  lessonId: LESSON_INVARIABLES,
  title: "Exercice 4 : ranger les conjonctions",
  intro:
    "Glisse chaque conjonction dans le bac « coordination » ou « subordination ».",
  screens: [
    {
      id: "conj-bins",
      prompt: "Range les conjonctions selon qu’elles coordonnent ou subordonnent.",
      mode: "bins",
      bins: [
        { id: "coord", label: "Coordination" },
        { id: "subord", label: "Subordination" },
      ],
      chips: [
        { id: "c-mais", label: "mais", correctBinId: "coord", wordClass: "conj-coord" },
        { id: "c-parce", label: "parce que", correctBinId: "subord", wordClass: "conj-subord" },
        { id: "c-et", label: "et", correctBinId: "coord", wordClass: "conj-coord" },
        { id: "c-quand", label: "quand", correctBinId: "subord", wordClass: "conj-subord" },
        { id: "c-donc", label: "donc", correctBinId: "coord", wordClass: "conj-coord" },
        { id: "c-si", label: "si", correctBinId: "subord", wordClass: "conj-subord" },
        { id: "c-ou", label: "ou", correctBinId: "coord", wordClass: "conj-coord" },
        { id: "c-lorsque", label: "lorsque", correctBinId: "subord", wordClass: "conj-subord" },
      ],
    },
  ],
};

/** Exercice 5 (invariables) — Interjections par nuance. */
export const INTERJECTIONS_SORT: SortMatchQuiz = {
  id: "interjections-ranger",
  lessonId: LESSON_INVARIABLES,
  title: "Exercice 5 : ranger les interjections",
  intro: "Glisse chaque interjection selon la nuance qu’elle exprime.",
  screens: [
    {
      id: "inter-bins",
      prompt: "Range les interjections : surprise, soulagement ou encouragement.",
      mode: "bins",
      wordClass: "interjection",
      bins: [
        { id: "surprise", label: "Surprise" },
        { id: "soulagement", label: "Soulagement" },
        { id: "encouragement", label: "Encouragement" },
      ],
      chips: [
        { id: "i-oh", label: "oh !", correctBinId: "surprise" },
        { id: "i-ouf", label: "ouf !", correctBinId: "soulagement" },
        { id: "i-bravo", label: "bravo !", correctBinId: "encouragement" },
        { id: "i-ah", label: "ah !", correctBinId: "surprise" },
        { id: "i-hourra", label: "hourra !", correctBinId: "encouragement" },
        { id: "i-fi", label: "tiens !", correctBinId: "surprise" },
      ],
    },
  ],
};

/** Exercice 6 (invariables) — Placer le mot invariable dans le trou de la phrase. */
export const INVARIABLES_TABLE: SortMatchQuiz = {
  id: "invariables-contexte",
  lessonId: LESSON_INVARIABLES,
  title: "Exercice 6 : mots invariables en contexte",
  intro:
    "Lis chaque phrase et glisse le mot manquant dans le trou. Deux colonnes : phrase et rôle.",
  screens: [
    {
      id: "inv-table",
      prompt: "Insère le bon mot invariable dans chaque phrase.",
      mode: "table",
      tableHeaders: { context: "Phrase", anchor: "Rôle", chip: "Mot" },
      chips: [
        { id: "m-vite", label: "vite", wordClass: "adverbe" },
        { id: "m-dans", label: "dans", wordClass: "preposition" },
        { id: "m-mais", label: "mais", wordClass: "conj-coord" },
        { id: "m-parce", label: "parce que", wordClass: "conj-subord" },
        { id: "m-ouf", label: "Ouf", wordClass: "interjection" },
        { id: "m-tres", label: "très", wordClass: "adverbe" },
      ],
      tableRows: [
        {
          id: "t-vite",
          context: "Noah court ___.",
          anchor: "Adverbe",
          correctChipId: "m-vite",
        },
        {
          id: "t-dans",
          context: "Maya lit ___ le jardin.",
          anchor: "Préposition",
          correctChipId: "m-dans",
        },
        {
          id: "t-mais",
          context: "Il pleut ___ nous sortons.",
          anchor: "Coordination",
          correctChipId: "m-mais",
        },
        {
          id: "t-parce",
          context: "Je reste ___ il pleut.",
          anchor: "Subordination",
          correctChipId: "m-parce",
        },
        {
          id: "t-ouf",
          context: "___ ! J’ai fini.",
          anchor: "Interjection",
          correctChipId: "m-ouf",
        },
        {
          id: "t-tres",
          context: "Léa est ___ contente.",
          anchor: "Adverbe",
          correctChipId: "m-tres",
        },
      ],
    },
  ],
};

const SORT_MATCH_QUIZZES: readonly SortMatchQuiz[] = [
  NOMS_GENRE_NATURE_SORT,
  DETERMINANTS_PAIR,
  ADJECTIFS_PAIR,
  VERBES_ETAT_ACTION,
  PRONOMS_TABLE,
  GROUPES_GN_SORT,
  GROUPES_GADJ_SORT,
  GROUPES_GV_SORT,
  GROUPES_GADV_SORT,
  GROUPES_PREP_SORT,
  ADVERBES_SORT,
  PREPOSITIONS_PAIR,
  CONJONCTIONS_SORT,
  INTERJECTIONS_SORT,
  INVARIABLES_TABLE,
];

export function listSortMatchQuizzes(lessonId: string): readonly SortMatchQuiz[] {
  return SORT_MATCH_QUIZZES.filter(
    (q) => q.lessonId === lessonId && q.screens.length > 0,
  );
}

export function getSortMatchQuiz(
  lessonId: string,
  exerciceParam?: string | null,
): SortMatchQuiz | undefined {
  if (!exerciceParam) return undefined;
  return listSortMatchQuizzes(lessonId).find((q) => q.id === exerciceParam);
}

export function agreementsMatch(
  chip: SortMatchAgreement,
  slot: SortMatchAgreement,
): boolean {
  if (chip.nombre !== slot.nombre) return false;
  if (chip.genre === "n" || slot.genre === "n") return true;
  return chip.genre === slot.genre;
}

/** Une place est juste : chip exact, ou même genre/nombre si `agreement` est défini. */
export function isChipCorrectForSlot(
  chip: SortMatchChip | undefined,
  slot: SortMatchSlot,
): boolean {
  if (!chip) return false;
  if (slot.agreement && chip.agreement) {
    return agreementsMatch(chip.agreement, slot.agreement);
  }
  return chip.id === slot.correctChipId;
}

export function gradeSortMatchScreen(
  screen: SortMatchScreen,
  placement: SortMatchPlacement,
): boolean {
  if (screen.mode === "bins") {
    for (const chip of screen.chips) {
      if (!chip.correctBinId) return false;
      if (placement[chip.id] !== chip.correctBinId) return false;
    }
    return true;
  }
  const rows = screen.mode === "table" ? screen.tableRows : screen.slots;
  if (!rows) return false;
  for (const row of rows) {
    const chipId = Object.entries(placement).find(([, slotId]) => slotId === row.id)?.[0];
    const chip = chipId ? screen.chips.find((c) => c.id === chipId) : undefined;
    if (!isChipCorrectForSlot(chip, row)) return false;
  }
  return true;
}

export function gradeSortMatchQuiz(
  screens: readonly SortMatchScreen[],
  answers: Record<string, SortMatchPlacement>,
): { score: number; total: number } {
  let score = 0;
  for (const screen of screens) {
    if (gradeSortMatchScreen(screen, answers[screen.id] ?? {})) score += 1;
  }
  return { score, total: screens.length };
}

/** Score détaillé : chaque étiquette / emplacement compte pour le donut. */
export function gradeSortMatchPlacementScore(
  screens: readonly SortMatchScreen[],
  answers: Record<string, SortMatchPlacement>,
): { score: number; total: number; percent: number } {
  let score = 0;
  let total = 0;
  for (const screen of screens) {
    const placement = answers[screen.id] ?? {};
    if (screen.mode === "bins") {
      for (const chip of screen.chips) {
        total += 1;
        if (chip.correctBinId && placement[chip.id] === chip.correctBinId) score += 1;
      }
      continue;
    }
    const rows = screen.mode === "table" ? screen.tableRows : screen.slots;
    if (!rows) continue;
    for (const row of rows) {
      total += 1;
      const chipId = Object.entries(placement).find(([, slotId]) => slotId === row.id)?.[0];
      const chip = chipId ? screen.chips.find((c) => c.id === chipId) : undefined;
      if (isChipCorrectForSlot(chip, row)) score += 1;
    }
  }
  const percent = total === 0 ? 0 : Math.round((score / total) * 100);
  return { score, total, percent };
}

export function chipDisplayParts(chip: SortMatchChip): readonly SortMatchLabelPart[] {
  if (chip.parts && chip.parts.length > 0) return chip.parts;
  return [{ text: chip.label }];
}

/** Mélange Fisher–Yates (copie). */
export function shuffleSortMatchItems<T>(items: readonly T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = next[i]!;
    next[i] = next[j]!;
    next[j] = tmp;
  }
  return next;
}
