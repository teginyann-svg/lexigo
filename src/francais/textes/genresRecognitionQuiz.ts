/**
 * Exercices Textes — QCM un item à la fois.
 */

import type { TextesGenreId } from "./genresRecognitionQuiz.types";

export type { TextesGenreId } from "./genresRecognitionQuiz.types";

export type TextesQuizChoice = {
  id: string;
  label: string;
};

export type TextesQuizItem = {
  id: string;
  /** Consigne affichée au-dessus des choix. */
  prompt: string;
  /** Extrait optionnel (EB Garamond). */
  excerpt?: string;
  /**
   * Mot / signe / groupe à mettre en gras dans l’extrait
   * (prioritaire sur la citation « … » de la consigne).
   */
  highlightInExcerpt?: string;
  /** Source / attribution sous l’extrait. */
  source?: string;
  choices: readonly TextesQuizChoice[];
  correctChoiceId: string;
  /** Illustration couverture (genres) — optionnel. */
  illustrationGenreId?: TextesGenreId;
  illustrationAlt?: string;
};

export type TextesQuiz = {
  /** Identifiant stable (URL `exercice=…`). Défaut = lessonId si omis. */
  id?: string;
  lessonId: string;
  title: string;
  intro: string;
  items: readonly TextesQuizItem[];
};

function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Mélange stable des choix (la bonne réponse n’est pas toujours en premier). */
export function shuffledQuizChoices(
  item: TextesQuizItem,
): readonly TextesQuizChoice[] {
  const arr = [...item.choices];
  let seed = hashSeed(item.id);
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  return arr;
}

/** @deprecated alias — préférer TextesQuiz */
export type TextesRecognitionQuiz = TextesQuiz;
/** @deprecated alias */
export type TextesRecognitionItem = TextesQuizItem;
export type TextesGenreChoice = TextesQuizChoice;

export const TEXTES_GENRE_CHOICES: readonly TextesQuizChoice[] = [
  { id: "narratif", label: "Narratif" },
  { id: "descriptif", label: "Descriptif" },
  { id: "informatif", label: "Informatif / explicatif" },
  { id: "argumentatif", label: "Argumentatif" },
  { id: "injonctif", label: "Injonctif" },
  { id: "poetique", label: "Poétique" },
  { id: "dialogue", label: "Dialogué" },
];

const GENRE_PROMPT = "Quel est le genre dominant ?";

/**
 * 7 textes courts du domaine public — ordre mélangé pour l’exercice
 * (pas le même ordre que le cours).
 */
export const GENRES_RECOGNITION_QUIZ: TextesQuiz = {
  lessonId: "genres-de-texte",
  title: "Exercice : reconnaître le genre",
  intro:
    "Un texte à la fois. Choisis le genre dominant, valide, puis passe au suivant.",
  items: [
    {
      id: "rec-poetique",
      prompt: GENRE_PROMPT,
      excerpt:
        "Les sanglots longs\nDes violons\nDe l’automne\nBlessent mon cœur\nD’une langueur\nMonotone.",
      source: "Paul Verlaine — Chanson d’automne (Poèmes saturniens, 1866)",
      choices: TEXTES_GENRE_CHOICES,
      correctChoiceId: "poetique",
      illustrationGenreId: "poetique",
      illustrationAlt: "Couverture de recueil de poèmes",
    },
    {
      id: "rec-narratif",
      prompt: GENRE_PROMPT,
      excerpt:
        "Il était une fois une petite fille de village, la plus jolie qu’on eût su voir ; sa mère en était folle, et sa mère-grand plus folle encore. Cette bonne femme lui fit faire un petit chaperon rouge qui lui seyait si bien que partout on l’appelait le Petit Chaperon rouge.",
      source: "Charles Perrault — Le Petit Chaperon rouge (1697)",
      choices: TEXTES_GENRE_CHOICES,
      correctChoiceId: "narratif",
      illustrationGenreId: "narratif",
      illustrationAlt: "Couverture de conte du temps passé",
    },
    {
      id: "rec-injonctif",
      prompt: GENRE_PROMPT,
      excerpt:
        "Prenez une livre de beurre frais ; mettez-le dans une casserole avec une pincée de farine ; faites-le fondre à petit feu ; ajoutez un verre de lait ; remuez sans cesse ; salez ; retirez du feu dès que la sauce épaissit.",
      source: "D’après Menon — La Cuisinière bourgeoise (XVIIIe s.)",
      choices: TEXTES_GENRE_CHOICES,
      correctChoiceId: "injonctif",
      illustrationGenreId: "injonctif",
      illustrationAlt: "Couverture de livre de cuisine",
    },
    {
      id: "rec-descriptif",
      prompt: GENRE_PROMPT,
      excerpt:
        "Assurément, Notre-Dame de Paris est, aujourd’hui encore, un édifice majestueux et sublime. […] Elle est comme une vieille reine découronnée. […] Cette façade […] présente à l’œil, simultanément, trois portails d’ogive […] une galerie dentelée et légère…",
      source: "Victor Hugo — Notre-Dame de Paris (1831)",
      choices: TEXTES_GENRE_CHOICES,
      correctChoiceId: "descriptif",
      illustrationGenreId: "descriptif",
      illustrationAlt: "Couverture du roman Notre-Dame de Paris",
    },
    {
      id: "rec-dialogue",
      prompt: GENRE_PROMPT,
      excerpt:
        "— Et Tartuffe ?\n— Tartuffe ? il se porte à merveille,\nGros et gras, teint frais, et bouche vermeille.\n— Le pauvre homme !",
      source: "Molière — Tartuffe (1664)",
      choices: TEXTES_GENRE_CHOICES,
      correctChoiceId: "dialogue",
      illustrationGenreId: "dialogue",
      illustrationAlt: "Affiche de pièce de théâtre Tartuffe",
    },
    {
      id: "rec-informatif",
      prompt: GENRE_PROMPT,
      excerpt:
        "L’abeille est un insecte qui vit en société. Elle construit des rayons de cire dans lesquels elle dépose le miel. On distingue dans la ruche la reine, les ouvrières et les faux bourdons.",
      source: "D’après Buffon — Histoire naturelle (XVIIIe s.)",
      choices: TEXTES_GENRE_CHOICES,
      correctChoiceId: "informatif",
      illustrationGenreId: "informatif",
      illustrationAlt: "Page d’encyclopédie Histoire naturelle",
    },
    {
      id: "rec-argumentatif",
      prompt: GENRE_PROMPT,
      excerpt:
        "La tolérance n’a jamais excité de guerre civile ; l’intolérance a couvert la terre de carnage. […] Plus les dogmes sont absurdes, plus les peines attachées à leur négation sont cruelles.",
      source: "Voltaire — Traité sur la tolérance (1763)",
      choices: TEXTES_GENRE_CHOICES,
      correctChoiceId: "argumentatif",
      illustrationGenreId: "argumentatif",
      illustrationAlt: "Page de journal d’opinion sur la tolérance",
    },
  ],
};

/** Exercice 9ème — Auteur, narrateur et personnages. */
export const AUTEUR_NARRATEUR_QUIZ: TextesQuiz = {
  lessonId: "auteur-narrateur-personnages",
  title: "Exercice : auteur, narrateur, personnages",
  intro:
    "Un item à la fois. Lis l’extrait ou la situation, choisis la bonne réponse, puis valide.",
  items: [
    {
      id: "anp-a",
      prompt: "Le narrateur est-il interne ou externe ?",
      excerpt: "Emma ouvrit son sac et chercha son téléphone.",
      choices: [
        { id: "interne", label: "Interne" },
        { id: "externe", label: "Externe" },
      ],
      correctChoiceId: "externe",
    },
    {
      id: "anp-b",
      prompt: "Le narrateur est-il interne ou externe ?",
      excerpt: "Je regarde par la fenêtre et j’aperçois mon père.",
      choices: [
        { id: "interne", label: "Interne" },
        { id: "externe", label: "Externe" },
      ],
      correctChoiceId: "interne",
    },
    {
      id: "anp-c-auteur",
      prompt:
        "Un livre est écrit par Marc Dubois. Dans le livre, le narrateur s’appelle Nathan. Qui est l’auteur ?",
      choices: [
        { id: "marc", label: "Marc Dubois" },
        { id: "nathan", label: "Nathan" },
        { id: "inconnu", label: "On ne peut pas le savoir" },
      ],
      correctChoiceId: "marc",
    },
    {
      id: "anp-c-narrateur",
      prompt:
        "Un livre est écrit par Marc Dubois. Dans le livre, le narrateur s’appelle Nathan. Qui est le narrateur ?",
      choices: [
        { id: "marc", label: "Marc Dubois" },
        { id: "nathan", label: "Nathan" },
        { id: "lecteur", label: "Le lecteur" },
      ],
      correctChoiceId: "nathan",
    },
    {
      id: "anp-d",
      prompt: "Quels sont les personnages ?",
      excerpt: "Sarah cherche son chien. Son voisin Karim décide de l’aider.",
      choices: [
        { id: "sarah-karim", label: "Sarah et Karim seulement" },
        { id: "sarah-karim-chien", label: "Sarah, Karim et le chien" },
        { id: "sarah", label: "Sarah seulement" },
        { id: "karim", label: "Karim seulement" },
      ],
      correctChoiceId: "sarah-karim-chien",
    },
  ],
};

const ZOE_MESSAGE =
  "Papa, je suis à la bibliothèque. Tu peux venir me chercher ici à 17 h ? — Zoé";

/** Exercice 9ème — Situation d’énonciation. */
export const SITUATION_ENONCIATION_QUIZ: TextesQuiz = {
  lessonId: "situation-enonciation",
  title: "Exercice : situation d’énonciation",
  intro:
    "Lis le message, puis réponds à chaque question. Un item à la fois — valide avant de passer au suivant.",
  items: [
    {
      id: "se-enonciateur",
      prompt: "Qui est l’énonciateur ?",
      excerpt: ZOE_MESSAGE,
      choices: [
        { id: "zoe", label: "Zoé" },
        { id: "papa", label: "Papa" },
        { id: "biblio", label: "La bibliothèque" },
      ],
      correctChoiceId: "zoe",
    },
    {
      id: "se-destinataire",
      prompt: "Qui est le destinataire ?",
      excerpt: ZOE_MESSAGE,
      choices: [
        { id: "zoe", label: "Zoé" },
        { id: "papa", label: "Son père" },
        { id: "inconnu", label: "On ne peut pas le savoir" },
      ],
      correctChoiceId: "papa",
    },
    {
      id: "se-lieu",
      prompt: "Quel est le lieu ?",
      excerpt: ZOE_MESSAGE,
      choices: [
        { id: "maison", label: "La maison" },
        { id: "biblio", label: "La bibliothèque" },
        { id: "ecole", label: "L’école" },
      ],
      correctChoiceId: "biblio",
    },
    {
      id: "se-moment",
      prompt: "Quel est le moment (situation d’énonciation) ?",
      excerpt: ZOE_MESSAGE,
      choices: [
        {
          id: "avant-17h",
          label: "Le moment où Zoé écrit le message (avant 17 h)",
        },
        { id: "17h", label: "17 h" },
        { id: "hier", label: "Hier" },
      ],
      correctChoiceId: "avant-17h",
    },
    {
      id: "se-indices",
      prompt: "Quels sont les indices d’énonciation ?",
      excerpt: ZOE_MESSAGE,
      choices: [
        { id: "je-tu-ici", label: "je, tu, ici" },
        { id: "zoe-papa", label: "Zoé, Papa" },
        { id: "biblio-17h", label: "bibliothèque, 17 h" },
      ],
      correctChoiceId: "je-tu-ici",
    },
  ],
};

/** Exercice 9ème — Énoncé ancré. */
export const ENONCE_ANCRE_QUIZ: TextesQuiz = {
  lessonId: "enonce-ancre",
  title: "Exercice : énoncé ancré",
  intro:
    "Repère les indices d’énonciation. Pour chaque phrase, dis si l’énoncé est ancré ou non.",
  items: [
    {
      id: "ea-a",
      prompt: "Cet énoncé est-il ancré ? Quels indices ?",
      excerpt: "Je te téléphone demain.",
      choices: [
        { id: "ancre", label: "Ancré — je, te, demain" },
        { id: "non", label: "Non ancré — aucun indice" },
        { id: "ancre-mauvais", label: "Ancré — téléphone seulement" },
      ],
      correctChoiceId: "ancre",
    },
    {
      id: "ea-b",
      prompt: "Cet énoncé est-il ancré ? Quels indices ?",
      excerpt: "Nous sommes ici depuis ce matin.",
      choices: [
        { id: "ancre", label: "Ancré — nous, ici, ce matin" },
        { id: "non", label: "Non ancré — aucun indice" },
        { id: "ancre-partiel", label: "Ancré — seulement « sommes »" },
      ],
      correctChoiceId: "ancre",
    },
    {
      id: "ea-c",
      prompt: "Cet énoncé est-il ancré ? Quels indices ?",
      excerpt: "Tu peux venir aujourd’hui ?",
      choices: [
        { id: "ancre", label: "Ancré — tu, aujourd’hui" },
        { id: "non", label: "Non ancré — aucun indice" },
        { id: "ancre-venir", label: "Ancré — venir seulement" },
      ],
      correctChoiceId: "ancre",
    },
    {
      id: "ea-d",
      prompt: "Cet énoncé est-il ancré ?",
      excerpt: "Le train arriva en gare à huit heures.",
      choices: [
        {
          id: "non",
          label: "Non ancré — aucun indice lié à la situation d’énonciation",
        },
        { id: "ancre", label: "Ancré — huit heures" },
        { id: "ancre-train", label: "Ancré — le train" },
      ],
      correctChoiceId: "non",
    },
  ],
};

const REGISTRE_CHOICES = [
  { id: "familier", label: "Familier" },
  { id: "courant", label: "Courant" },
  { id: "soutenu", label: "Soutenu" },
] as const;

/** Exercice 9ème — Registres de langue. */
export const REGISTRES_LANGUE_QUIZ: TextesQuiz = {
  lessonId: "registres-de-langue",
  title: "Exercice : registres de langue",
  intro: "Indique le registre de chaque phrase. Un item à la fois.",
  items: [
    {
      id: "rl-a",
      prompt: "Quel est le registre de cette phrase ?",
      excerpt: "J’en ai marre de ce truc !",
      choices: REGISTRE_CHOICES,
      correctChoiceId: "familier",
    },
    {
      id: "rl-b",
      prompt: "Quel est le registre de cette phrase ?",
      excerpt: "Je suis désolé, je serai en retard.",
      choices: REGISTRE_CHOICES,
      correctChoiceId: "courant",
    },
    {
      id: "rl-c",
      prompt: "Quel est le registre de cette phrase ?",
      excerpt: "Je vous prie de bien vouloir accepter mes excuses.",
      choices: REGISTRE_CHOICES,
      correctChoiceId: "soutenu",
    },
    {
      id: "rl-d",
      prompt: "Quel est le registre de cette phrase ?",
      excerpt: "T’inquiète, j’arrive !",
      choices: REGISTRE_CHOICES,
      correctChoiceId: "familier",
    },
  ],
};

/** Exercice 9ème — Le roman (incipit, débuts, clôture). */
export const LE_ROMAN_QUIZ: TextesQuiz = {
  lessonId: "le-roman",
  title: "Exercice : le roman",
  intro: "Une question à la fois. Choisis la bonne réponse.",
  items: [
    {
      id: "roman-a",
      prompt: "Qu’est-ce que l’incipit ?",
      choices: [
        { id: "fin", label: "La fin du roman" },
        { id: "debut", label: "Le début du roman" },
        { id: "theme", label: "Le titre du roman seulement" },
      ],
      correctChoiceId: "debut",
    },
    {
      id: "roman-b",
      prompt: "Quel est un rôle de l’incipit ?",
      choices: [
        { id: "envie", label: "Donner envie de continuer la lecture" },
        { id: "fin", label: "Présenter le dénouement" },
        { id: "auteur", label: "Donner le nom de l’auteur seulement" },
      ],
      correctChoiceId: "envie",
    },
    {
      id: "roman-c",
      prompt: "Comment le narrateur peut-il commencer un roman ?",
      choices: [
        { id: "deux", label: "Par une situation initiale ou en plongeant dans l’action" },
        { id: "seul", label: "Uniquement par un dénouement" },
        { id: "titre", label: "Uniquement par le titre" },
      ],
      correctChoiceId: "deux",
    },
    {
      id: "roman-d",
      prompt: "Qu’est-ce que le dénouement ?",
      choices: [
        { id: "debut", label: "La première page du roman" },
        { id: "action", label: "L’action finale de l’intrigue" },
        { id: "lieu", label: "Le lieu de l’action seulement" },
      ],
      correctChoiceId: "action",
    },
    {
      id: "roman-e",
      prompt: "Dans un roman d’apprentissage, comparer le début et la fin permet de…",
      choices: [
        { id: "progres", label: "Mesurer les progrès du héros" },
        { id: "auteur", label: "Connaître l’âge de l’auteur" },
        { id: "pages", label: "Compter le nombre de pages" },
      ],
      correctChoiceId: "progres",
    },
  ],
};

const QUIZZES: readonly TextesQuiz[] = [
  GENRES_RECOGNITION_QUIZ,
  AUTEUR_NARRATEUR_QUIZ,
  SITUATION_ENONCIATION_QUIZ,
  ENONCE_ANCRE_QUIZ,
  REGISTRES_LANGUE_QUIZ,
  LE_ROMAN_QUIZ,
];

export function getTextesRecognitionQuiz(lessonId: string): TextesQuiz | undefined {
  return QUIZZES.find((q) => q.lessonId === lessonId);
}

export function gradeTextesRecognition(
  items: readonly TextesQuizItem[],
  answers: Record<string, string>,
): { score: number; total: number } {
  let score = 0;
  for (const item of items) {
    if (answers[item.id] === item.correctChoiceId) score += 1;
  }
  return { score, total: items.length };
}
