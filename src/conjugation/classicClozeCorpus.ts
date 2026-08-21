/**
 * Public-domain / classic French excerpts for Verbox Phrases (school cloze).
 * Shortened for ages ~10–16; blanks are conjugated verb forms.
 */

import { clozeTenseLabel } from "./clozeTenseLabel";

export type ClassicClozeDifficulty = "facile" | "moyen" | "difficile";

export const CLASSIC_CLOZE_DIFFICULTY_ORDER: ClassicClozeDifficulty[] = [
  "facile",
  "moyen",
  "difficile",
];

export const CLASSIC_CLOZE_DIFFICULTY_LABELS: Record<ClassicClozeDifficulty, string> = {
  facile: "Facile",
  moyen: "Moyen",
  difficile: "Difficile",
};

export type ClassicClozeGloss = {
  /** Lemma / form shown with * in the text. */
  term: string;
  /** Kid-friendly definition (FR). */
  definition: string;
};

export type ClassicClozeBlank = {
  id: string;
  expected: string;
  /** Infinitive shown as hint. */
  hint: string;
  /** Temps / mode affiché à côté de l’infinitif (ex. « Imparfait »). */
  tenseLabel?: string;
  /** Rare verb/word — marked with * next to the hint. */
  rare?: boolean;
};

export type ClassicClozeSegment =
  | { type: "text"; value: string }
  | { type: "blank"; blank: ClassicClozeBlank };

export type ClassicClozeParagraph = {
  id: string;
  segments: ClassicClozeSegment[];
};

export type ClassicClozeText = {
  id: string;
  title: string;
  author: string;
  work: string;
  difficulty: ClassicClozeDifficulty;
  glossary: ClassicClozeGloss[];
  paragraphs: ClassicClozeParagraph[];
};

type Chunk = string | { expected: string; hint: string };

type TextMeta = {
  difficulty: ClassicClozeDifficulty;
  glossary: ClassicClozeGloss[];
};

function plainFromChunks(chunks: Chunk[]): string {
  return chunks.map((c) => (typeof c === "string" ? c : c.expected)).join("");
}

/** True when the passage ends on a sentence boundary (. ! ? …), ignoring glossary *. */
export function clozePlainEndsAtSentence(plain: string): boolean {
  const t = String(plain ?? "")
    .replace(/\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return /[.!?…]\s*[»"”')]*\s*$/u.test(t);
}

function joinChunkLists(a: Chunk[], b: Chunk[]): Chunk[] {
  if (a.length === 0) return [...b];
  if (b.length === 0) return [...a];
  const last = a[a.length - 1]!;
  const first = b[0]!;
  if (typeof last === "string" && typeof first === "string") {
    const needSpace =
      !/\s$/u.test(last) && !/^\s|^[,.;:!?…»"”')]/u.test(first);
    return [
      ...a.slice(0, -1),
      `${last}${needSpace ? " " : ""}${first}`,
      ...b.slice(1),
    ];
  }
  if (typeof last === "object" && typeof first === "string") {
    if (/^\s|^[,.;:!?…»"”')]/u.test(first)) return [...a, ...b];
    return [...a, ` ${first}`, ...b.slice(1)];
  }
  if (typeof last === "string" && typeof first === "object") {
    if (/\s$/u.test(last)) return [...a, ...b];
    return [...a.slice(0, -1), `${last} `, ...b];
  }
  return [...a, ...b];
}

/**
 * Merge authored paragraph slices so each unit ends at a full stop
 * (never mid-sentence / trailing comma / « dit » alone).
 */
export function mergeClozeParagraphsToSentenceEnds(
  paragraphs: Chunk[][],
): Chunk[][] {
  const out: Chunk[][] = [];
  let buf: Chunk[] = [];
  for (const p of paragraphs) {
    buf = joinChunkLists(buf, p);
    if (clozePlainEndsAtSentence(plainFromChunks(buf))) {
      out.push(buf);
      buf = [];
    }
  }
  if (buf.length > 0) {
    if (!clozePlainEndsAtSentence(plainFromChunks(buf))) {
      buf = joinChunkLists(buf, ["."]);
    }
    out.push(buf);
  }
  return out;
}

function paragraph(textId: string, index: number, chunks: Chunk[]): ClassicClozeParagraph {
  let blankSeq = 0;
  const segments: ClassicClozeSegment[] = chunks.map((chunk) => {
    if (typeof chunk === "string") return { type: "text", value: chunk };
    blankSeq += 1;
    return {
      type: "blank",
      blank: {
        id: `${textId}-p${index}-b${blankSeq}`,
        expected: chunk.expected,
        hint: chunk.hint,
        tenseLabel: clozeTenseLabel(chunk.hint, chunk.expected),
      },
    };
  });
  return { id: `${textId}-p${index}`, segments };
}

function text(
  id: string,
  title: string,
  author: string,
  work: string,
  paragraphs: Chunk[][],
): Omit<ClassicClozeText, "difficulty" | "glossary"> {
  const normalized = mergeClozeParagraphsToSentenceEnds(paragraphs);
  return {
    id,
    title,
    author,
    work,
    paragraphs: normalized.map((chunks, i) => paragraph(id, i + 1, chunks)),
  };
}

function foldKey(value: string): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Insert * after glossary terms that appear in prose (once per occurrence). */
function starTermsInProse(value: string, terms: string[]): string {
  let out = value;
  const sorted = [...terms].sort((a, b) => b.length - a.length);
  for (const term of sorted) {
    const re = new RegExp(`(?<!\\p{L})(${escapeRegExp(term)})(?!\\*|\\p{L})`, "giu");
    out = out.replace(re, "$1*");
  }
  return out;
}

function enrichText(
  raw: Omit<ClassicClozeText, "difficulty" | "glossary">,
  meta: TextMeta,
): ClassicClozeText {
  const terms = meta.glossary.map((g) => g.term);
  const rareKeys = new Set(terms.map(foldKey));
  const paragraphs = raw.paragraphs.map((p) => ({
    ...p,
    segments: p.segments.map((s) => {
      if (s.type === "text") {
        return { type: "text" as const, value: starTermsInProse(s.value, terms) };
      }
      const rare =
        rareKeys.has(foldKey(s.blank.expected)) || rareKeys.has(foldKey(s.blank.hint));
      return {
        type: "blank" as const,
        blank: {
          ...s.blank,
          rare: rare || undefined,
          tenseLabel: s.blank.tenseLabel ?? clozeTenseLabel(s.blank.hint, s.blank.expected),
        },
      };
    }),
  }));
  return {
    ...raw,
    difficulty: meta.difficulty,
    glossary: meta.glossary,
    paragraphs,
  };
}

/**
 * Difficulty + glossary for each excerpt (ages ~10–16).
 * Keep the same criteria for every future text — see `.cursor/rules/verbox-phrases-glossary.mdc`.
 *
 * - facile: short SVO / everyday verbs; ≤ ~2 truly rare items
 * - moyen: relatives, passé simple density, several literary/rare items
 * - difficile: archaic/poetic lexicon, inversions, imparfait du subjonctif, dense rares
 * Glossary: only uncommon words/verbs (shown with * + definitions under the passage).
 */
const TEXT_META: Record<string, TextMeta> = {
  // —— Facile : narration simple, lexique courant ——
  "chevre-seguin": {
    difficulty: "facile",
    glossary: [
      {
        term: "à tout prix",
        definition: "Quoi qu’il arrive, absolument (même si c’est risqué).",
      },
    ],
  },
  "tour-du-monde": {
    difficulty: "facile",
    glossary: [
      { term: "paria", definition: "Fit un pari (promesse risquée pour gagner)." },
      { term: "parier", definition: "Faire un pari." },
      { term: "imprévus", definition: "Événements auxquels on ne s’attendait pas." },
      { term: "domestique", definition: "Personne employée au service d’une maison." },
    ],
  },
  "dernier-jour": {
    difficulty: "facile",
    glossary: [
      {
        term: "participes",
        definition: "Formes verbales comme « mangé », « fini » (cours de grammaire).",
      },
      { term: "d’autant que", definition: "Surtout parce que." },
    ],
  },
  "trois-mousquetaires": {
    difficulty: "facile",
    glossary: [
      { term: "logis", definition: "Maison, endroit où l’on habite (mot un peu vieux)." },
      { term: "Gascon", definition: "Habitant de la Gascogne (sud-ouest de la France)." },
      {
        term: "mousquetaire",
        definition: "Soldat du roi autrefois armé d’un mousquet (ancêtre du fusil).",
      },
      { term: "hommes d’armes", definition: "Soldats, guerriers." },
    ],
  },
  cyrano: {
    difficulty: "facile",
    glossary: [
      {
        term: "en son nom",
        definition: "En disant que c’est lui qui parle ; ici : sans avouer que c’est Cyrano.",
      },
    ],
  },
  "lievre-tortue": {
    difficulty: "facile",
    glossary: [
      {
        term: "Gageons",
        definition: "Faisons un pari / un défi (verbe « gager »).",
      },
      {
        term: "à point",
        definition: "Au bon moment ; « partir à point » = ne pas partir trop tôt ni trop tard.",
      },
    ],
  },

  // —— Moyen : fables / contes accessibles, quelques rares, relatives ——
  "corbeau-renard": {
    difficulty: "moyen",
    glossary: [
      { term: "perché", definition: "Installé en haut (sur une branche)." },
      { term: "percher", definition: "Se placer en hauteur, comme un oiseau." },
      { term: "alléché", definition: "Attiré par une bonne odeur, qui donne envie." },
      { term: "allécher", definition: "Attirer par quelque chose d’agréable." },
      { term: "tint", definition: "Ici : dit, adressa (passé simple de « tenir un langage »)." },
      { term: "proie", definition: "Ce qu’on capture pour manger." },
      { term: "Maître", definition: "Titre poli / un peu moqueur devant un nom (dans les fables)." },
    ],
  },
  "cigale-fourmi": {
    difficulty: "moyen",
    glossary: [
      { term: "dépourvue", definition: "Qui n’a plus rien, sans réserves." },
      { term: "bise", definition: "Vent froid de l’hiver." },
      { term: "vermisseau", definition: "Tout petit ver ; ici : une misérable nourriture." },
      { term: "subsister", definition: "Avoir de quoi vivre, survivre." },
      {
        term: "aise",
        definition: "Plaisir ; « j’en suis fort aise » = ça me fait bien plaisir.",
      },
      { term: "sèchement", definition: "D’un ton dur, sans gentillesse." },
      { term: "crier famine", definition: "Dire qu’on a faim, supplier faute de nourriture." },
    ],
  },
  "chaperon-rouge": {
    difficulty: "moyen",
    glossary: [
      { term: "chaperon", definition: "Petit capuchon / bonnet qui couvre la tête." },
      {
        term: "seyait",
        definition: "Lui allait très bien (verbe rare « seoir »).",
      },
      {
        term: "seoir",
        definition: "Convenir, aller bien (vêtement) — verbe peu usité aujourd’hui.",
      },
      {
        term: "tendresse particulière",
        definition: "Amour / affection plus forte que pour les autres.",
      },
    ],
  },
  "chat-botte": {
    difficulty: "moyen",
    glossary: [
      { term: "meunier", definition: "Personne qui fabrique la farine dans un moulin." },
      { term: "cadet", definition: "Le plus jeune des frères." },
      {
        term: "affligez",
        definition: "Attristez ; « ne vous affligez point » = ne soyez pas triste.",
      },
      { term: "affliger", definition: "Rendre triste, faire de la peine." },
      {
        term: "point",
        definition: "Ici (vieux) : pas ; « ne … point » = ne … pas.",
      },
      {
        term: "meure",
        definition: "Forme du subjonctif de « mourir » (après « il faut que »).",
      },
      { term: "mourir", definition: "Cesser de vivre." },
    ],
  },
  "bourgeois-gentilhomme": {
    difficulty: "moyen",
    glossary: [
      {
        term: "homme de qualité",
        definition: "Personne de la noblesse, de haut rang (expression d’époque).",
      },
      { term: "gentilhomme", definition: "Noble ; homme de la cour." },
      { term: "fantaisies", definition: "Envies bizarres, idées un peu folles." },
      { term: "sous cape", definition: "En cachette, sans le montrer." },
      {
        term: "flattaient",
        definition: "Disaient du bien (souvent pour plaire ou gagner quelque chose).",
      },
      { term: "flatter", definition: "Dire des compliments (parfois intéressés)." },
    ],
  },
  candide: {
    difficulty: "moyen",
    glossary: [
      { term: "mœurs", definition: "Façon de se conduire ; habitudes morales." },
      { term: "physionomie", definition: "Visage ; expression du visage." },
      {
        term: "domestiques",
        definition: "Serviteurs d’une grande maison (mot d’époque).",
      },
      {
        term: "jugement assez droit",
        definition: "Bon sens, esprit juste (formulation littéraire).",
      },
      { term: "Westphalie", definition: "Région de la région historique en Allemagne." },
    ],
  },
  "mare-diable": {
    difficulty: "moyen",
    glossary: [
      { term: "laboureur", definition: "Paysan qui travaille la terre." },
      { term: "sillon", definition: "Ligne creusée dans la terre par la charrue." },
      { term: "charrue", definition: "Outil agricole pour retourner la terre." },
      {
        term: "s’ouvrait",
        definition: "Se fendait, se séparait (la terre sous le fer).",
      },
    ],
  },
  "misérables-cosette": {
    difficulty: "moyen",
    glossary: [
      { term: "besognes", definition: "Travaux pénibles, corvées (mot littéraire)." },
      { term: "sans relâche", definition: "Sans s’arrêter, tout le temps." },
      { term: "bienveillante", definition: "Qui veut du bien, protectrice." },
    ],
  },
  "pere-goriot": {
    difficulty: "moyen",
    glossary: [
      {
        term: "pensionnaires",
        definition: "Personnes qui louent une chambre avec les repas.",
      },
      {
        term: "pension",
        definition: "Maison où l’on loge et mange contre paiement.",
      },
      {
        term: "régnait",
        definition: "Dirigeait comme une reine ; commandait (sens figuré).",
      },
      { term: "régner", definition: "Être roi ; ici : commander, dominer." },
    ],
  },
  "rouge-noir": {
    difficulty: "moyen",
    glossary: [
      {
        term: "condition",
        definition: "Ici : rang social (riche / pauvre, noble / peuple).",
      },
      {
        term: "s’élever",
        definition: "Monter dans la société, réussir mieux que sa famille.",
      },
      {
        term: "saisissait",
        definition: "Prenait tout à coup (la colère l’envahissait).",
      },
      { term: "saisir", definition: "Attraper ; ici : envahir soudainement." },
      {
        term: "coûte que coûte",
        definition: "Quoi qu’il en coûte, absolument.",
      },
    ],
  },
  "belle-au-bois": {
    difficulty: "moyen",
    glossary: [
      {
        term: "fées",
        definition: "Êtres magiques des contes, qui peuvent aider ou punir.",
      },
      {
        term: "fuseau",
        definition: "Petit outil pour filer la laine ou le lin.",
      },
      {
        term: "fussent",
        definition: "Forme du subjonctif imparfait d’« être » (après « pour que »).",
      },
      {
        term: "vînt",
        definition: "Forme du subjonctif imparfait de « venir ».",
      },
      {
        term: "enchantement",
        definition: "Sortilège, magie qui transforme ou endort.",
      },
      {
        term: "accoucha",
        definition: "Donna naissance (verbe « accoucher »).",
      },
      { term: "accoucher", definition: "Donner naissance à un enfant." },
    ],
  },

  // —— Difficile : archaïsmes, poésie, subjonctif imparfait, inversions ——
  cendrillon: {
    difficulty: "difficile",
    glossary: [
      { term: "gentilhomme", definition: "Homme de la noblesse." },
      {
        term: "secondes noces",
        definition: "Deuxième mariage (après la mort du premier conjoint).",
      },
      { term: "noces", definition: "Mariage." },
      { term: "hautaine", definition: "Orgueilleuse, méprisante." },
      {
        term: "eût",
        definition: "Forme rare (imparfait du subjonctif d’« avoir ») : « qu’on eût vue » ≈ qu’on aurait vue.",
      },
      {
        term: "sans exemple",
        definition: "Inégalée, qu’on n’a jamais vue ailleurs.",
      },
    ],
  },
  "demain-aube": {
    difficulty: "difficile",
    glossary: [
      { term: "aube", definition: "Tout début du jour, avant le lever du soleil." },
      {
        term: "blanchit",
        definition: "Devient pâle / claire (la campagne au lever du jour).",
      },
      { term: "blanchir", definition: "Devenir blanc ou plus clair." },
      {
        term: "demeurer",
        definition: "Rester (mot un peu littéraire) ; ici : rester loin de toi.",
      },
      {
        term: "ne puis",
        definition: "Je ne peux pas (forme littéraire de « je ne peux »).",
      },
      { term: "au dehors", definition: "À l’extérieur, autour de soi." },
    ],
  },
  parure: {
    difficulty: "difficile",
    glossary: [
      {
        term: "dot",
        definition: "Argent ou biens donnés autrefois pour un mariage.",
      },
      { term: "commis", definition: "Petit employé de bureau / du ministère." },
      {
        term: "délicatesses",
        definition: "Choses raffinées, élégantes, de luxe.",
      },
      {
        term: "espérances",
        definition: "Ici : perspectives d’héritage ou de mariage avantageux.",
      },
      {
        term: "nées comme par une erreur du destin",
        definition: "Nées dans un milieu qui ne leur « correspond » pas (formule littéraire).",
      },
    ],
  },
  "loup-agneau": {
    difficulty: "difficile",
    glossary: [
      { term: "désaltérait", definition: "Buvait pour calmer sa soif." },
      { term: "désaltérer", definition: "Boire pour étancher la soif." },
      { term: "onde", definition: "Eau qui coule (mot poétique)." },
      { term: "survient", definition: "Arrive soudainement." },
      { term: "survenir", definition: "Arriver tout à coup." },
      { term: "à jeun", definition: "Sans avoir mangé." },
      { term: "hardi", definition: "Qui ose trop, téméraire." },
      { term: "breuvage", definition: "Boisson (mot littéraire)." },
      {
        term: "Votre Majesté",
        definition: "Titre pour parler à un roi (ici : le Loup, par ironie / peur).",
      },
      {
        term: "La raison du plus fort",
        definition: "L’idée que celui qui a la force a « raison » (critique de La Fontaine).",
      },
    ],
  },
  "lac-lamartine": {
    difficulty: "difficile",
    glossary: [
      { term: "rivages", definition: "Bords d’une mer ou d’un lac." },
      { term: "néant", definition: "Le rien ; ce qui n’existe plus." },
      {
        term: "océan des âges",
        definition: "Image poétique : le temps qui passe comme une mer immense.",
      },
      { term: "ancre", definition: "Objet qui arrête un bateau ; ici : s’arrêter un moment." },
      {
        term: "carrière",
        definition: "Ici : course, parcours (l’année a fini son chemin).",
      },
      { term: "flots", definition: "Vagues, eau agitée." },
      { term: "chéris", definition: "Aimés tendrement." },
      { term: "chérir", definition: "Aimer beaucoup." },
      { term: "mugissais", definition: "Faisais un bruit sourd et fort (vagues / vent)." },
      { term: "mugir", definition: "Faire un bruit grave et puissant." },
      { term: "flancs", definition: "Côtés (des rochers)." },
      { term: "déchirés", definition: "Fendus, abîmés, déchiquetés." },
    ],
  },
  albatros: {
    difficulty: "difficile",
    glossary: [
      {
        term: "albatros",
        definition: "Très grand oiseau de mer aux longues ailes.",
      },
      {
        term: "indolents",
        definition: "Lents, peu actifs (ici : compagnons de voyage).",
      },
      {
        term: "gouffres amers",
        definition: "Image poétique : la mer profonde et salée.",
      },
      {
        term: "azur",
        definition: "Le bleu du ciel (mot poétique).",
      },
      {
        term: "piteusement",
        definition: "D’une manière triste, digne de pitié.",
      },
      {
        term: "avirons",
        definition: "Rames d’un bateau ; ici : image des ailes traînant au sol.",
      },
      {
        term: "veule",
        definition: "Sans force, sans énergie (mot littéraire).",
      },
      {
        term: "a-t-on",
        definition: "Inversion pour une question / après « à peine » (style littéraire).",
      },
    ],
  },
};

/** Classic excerpts (5 short paragraphs each) for Verbox Phrases. */
const CLASSIC_CLOZE_TEXTS_RAW = [
  text(
    "corbeau-renard",
    "Le Corbeau et le Renard",
    "Jean de La Fontaine",
    "Fables",
    [
      [
        "Maître Corbeau, sur un arbre ",
        { expected: "perché", hint: "percher" },
        ", ",
        { expected: "tenait", hint: "tenir" },
        " en son bec un fromage.",
      ],
      [
        "Maître Renard, par l’odeur ",
        { expected: "alléché", hint: "allécher" },
        ", lui ",
        { expected: "tint", hint: "tenir" },
        " à peu près ce langage :",
      ],
      [
        "« Hé ! bonjour, Monsieur du Corbeau. Que vous ",
        { expected: "êtes", hint: "être" },
        " joli ! que vous me ",
        { expected: "semblez", hint: "sembler" },
        " beau ! »",
      ],
      [
        "À ces mots, le Corbeau ne se ",
        { expected: "sent", hint: "sentir" },
        " pas de joie ; et, pour ",
        { expected: "montrer", hint: "montrer" },
        " sa belle voix,",
      ],
      [
        "il ",
        { expected: "ouvre", hint: "ouvrir" },
        " un large bec, ",
        { expected: "laisse", hint: "laisser" },
        " tomber sa proie.",
      ],
    ],
  ),
  text(
    "cigale-fourmi",
    "La Cigale et la Fourmi",
    "Jean de La Fontaine",
    "Fables",
    [
      [
        "La Cigale, ayant ",
        { expected: "chanté", hint: "chanter" },
        " tout l’été, se ",
        { expected: "trouva", hint: "trouver" },
        " fort dépourvue quand la bise ",
        { expected: "fut", hint: "être" },
        " venue.",
      ],
      [
        "Pas un seul petit morceau de mouche ou de vermisseau. Elle ",
        { expected: "alla", hint: "aller" },
        " crier famine chez la Fourmi sa voisine,",
      ],
      [
        "la ",
        { expected: "priant", hint: "prier" },
        " de lui ",
        { expected: "prêter", hint: "prêter" },
        " quelque grain pour ",
        { expected: "subsister", hint: "subsister" },
        " jusqu’à la saison nouvelle.",
      ],
      [
        "« Vous ",
        { expected: "chantiez", hint: "chanter" },
        " ? j’en suis fort aise. Eh bien ! ",
        { expected: "dansez", hint: "danser" },
        " maintenant. »",
      ],
      [
        "La Fourmi ",
        { expected: "répondit", hint: "répondre" },
        " sèchement : elle n’",
        { expected: "était", hint: "être" },
        " pas d’humeur à ",
        { expected: "prêter", hint: "prêter" },
        ".",
      ],
    ],
  ),
  text(
    "chaperon-rouge",
    "Le Petit Chaperon rouge",
    "Charles Perrault",
    "Contes de ma mère l’Oye",
    [
      [
        "Il ",
        { expected: "était", hint: "être" },
        " une petite fille que sa mère ",
        { expected: "aimait", hint: "aimer" },
        " d’une tendresse particulière.",
      ],
      [
        "Sa grand-mère lui ",
        { expected: "fit", hint: "faire" },
        " faire un petit chaperon rouge, qui lui ",
        { expected: "seyait", hint: "seoir" },
        " si bien",
      ],
      [
        "qu’on l’",
        { expected: "appela", hint: "appeler" },
        " partout le Petit Chaperon rouge. Un jour, sa mère lui ",
        { expected: "dit", hint: "dire" },
        " :",
      ],
      [
        "« Va ",
        { expected: "voir", hint: "voir" },
        " comment se ",
        { expected: "porte", hint: "porter" },
        " ta grand-mère, car on m’a ",
        { expected: "dit", hint: "dire" },
        " qu’elle ",
        { expected: "était", hint: "être" },
        " malade. »",
      ],
      [
        "Le Petit Chaperon rouge ",
        { expected: "partit", hint: "partir" },
        " aussitôt pour ",
        { expected: "aller", hint: "aller" },
        " chez sa grand-mère.",
      ],
    ],
  ),
  text(
    "cendrillon",
    "Cendrillon",
    "Charles Perrault",
    "Contes de ma mère l’Oye",
    [
      [
        "Il ",
        { expected: "était", hint: "être" },
        " une fois un gentilhomme qui ",
        { expected: "épousa", hint: "épouser" },
        ", en secondes noces, une femme la plus hautaine",
      ],
      [
        "qu’on eût jamais ",
        { expected: "vue", hint: "voir" },
        ". Elle ",
        { expected: "avait", hint: "avoir" },
        " deux filles de son humeur,",
      ],
      [
        "et qui lui ",
        { expected: "ressemblaient", hint: "ressembler" },
        " en toutes choses. Le mari ",
        { expected: "avait", hint: "avoir" },
        ", de son côté, une jeune fille,",
      ],
      [
        "mais d’une douceur et d’une bonté sans exemple : elle ",
        { expected: "tenait", hint: "tenir" },
        " cela de sa mère,",
      ],
      [
        "qui ",
        { expected: "avait", hint: "avoir" },
        " été la meilleure personne du monde. La pauvre enfant ",
        { expected: "souffrait", hint: "souffrir" },
        " tout avec patience.",
      ],
    ],
  ),
  text(
    "demain-aube",
    "Demain, dès l’aube…",
    "Victor Hugo",
    "Les Contemplations",
    [
      [
        "Demain, dès l’aube, à l’heure où ",
        { expected: "blanchit", hint: "blanchir" },
        " la campagne, je ",
        { expected: "partirai", hint: "partir" },
        ".",
      ],
      [
        "Vois-tu, je ",
        { expected: "sais", hint: "savoir" },
        " que tu m’",
        { expected: "attends", hint: "attendre" },
        ". J’",
        { expected: "irai", hint: "aller" },
        " par la forêt,",
      ],
      [
        "j’",
        { expected: "irai", hint: "aller" },
        " par la montagne. Je ne puis ",
        { expected: "demeurer", hint: "demeurer" },
        " loin de toi plus longtemps.",
      ],
      [
        "Je ",
        { expected: "marcherai", hint: "marcher" },
        " les yeux ",
        { expected: "fixés", hint: "fixer" },
        " sur mes pensées,",
      ],
      [
        "sans rien ",
        { expected: "voir", hint: "voir" },
        " au dehors, sans ",
        { expected: "entendre", hint: "entendre" },
        " aucun bruit.",
      ],
    ],
  ),
  text(
    "dernier-jour",
    "La dernière classe",
    "Alphonse Daudet",
    "Contes du lundi",
    [
      [
        "Ce matin-là, j’",
        { expected: "étais", hint: "être" },
        " très en retard pour ",
        { expected: "aller", hint: "aller" },
        " à l’école,",
      ],
      [
        "et j’",
        { expected: "avais", hint: "avoir" },
        " grand-peur d’être ",
        { expected: "grondé", hint: "gronder" },
        ", d’autant que M. Hamel ",
        { expected: "avait", hint: "avoir" },
        " dit",
      ],
      [
        "qu’il nous ",
        { expected: "interrogerait", hint: "interroger" },
        " sur les participes, et je n’en ",
        { expected: "savais", hint: "savoir" },
        " pas le premier mot.",
      ],
      [
        "Un instant, l’idée me ",
        { expected: "vint", hint: "venir" },
        " de ",
        { expected: "manquer", hint: "manquer" },
        " la classe et de ",
        { expected: "prendre", hint: "prendre" },
        " ma course à travers champs.",
      ],
      [
        "Mais j’",
        { expected: "eus", hint: "avoir" },
        " la force de ",
        { expected: "résister", hint: "résister" },
        ", et je ",
        { expected: "courus", hint: "courir" },
        " bien vite vers l’école.",
      ],
    ],
  ),
  text(
    "chevre-seguin",
    "La chèvre de monsieur Seguin",
    "Alphonse Daudet",
    "Lettres de mon moulin",
    [
      [
        "Monsieur Seguin n’",
        { expected: "avait", hint: "avoir" },
        " jamais ",
        { expected: "eu", hint: "avoir" },
        " de bonheur avec ses chèvres.",
      ],
      [
        "Il les ",
        { expected: "perdait", hint: "perdre" },
        " toutes de la même façon : un beau matin, elles ",
        { expected: "cassaient", hint: "casser" },
        " leur corde,",
      ],
      [
        "s’en ",
        { expected: "allaient", hint: "aller" },
        " dans la montagne, et là-haut le loup les ",
        { expected: "mangeait", hint: "manger" },
        ".",
      ],
      [
        "Ni les caresses de leur maître, ni la peur du loup, rien ne les ",
        { expected: "retenait", hint: "retenir" },
        ".",
      ],
      [
        "C’",
        { expected: "était", hint: "être" },
        ", paraît-il, des bêtes indépendantes, qui ",
        { expected: "voulaient", hint: "vouloir" },
        " à tout prix le grand air et la liberté.",
      ],
    ],
  ),
  text(
    "trois-mousquetaires",
    "Les Trois Mousquetaires",
    "Alexandre Dumas",
    "Les Trois Mousquetaires",
    [
      [
        "D’Artagnan ",
        { expected: "arriva", hint: "arriver" },
        " à Paris un matin d’avril. Il ",
        { expected: "cherchait", hint: "chercher" },
        " le logis de M. de Tréville.",
      ],
      [
        "Le jeune Gascon ",
        { expected: "portait", hint: "porter" },
        " son épée avec une fierté qui ",
        { expected: "faisait", hint: "faire" },
        " sourire les passants.",
      ],
      [
        "Il ",
        { expected: "espérait", hint: "espérer" },
        " ",
        { expected: "devenir", hint: "devenir" },
        " mousquetaire, comme son père le lui ",
        { expected: "avait", hint: "avoir" },
        " conseillé.",
      ],
      [
        "Dans la rue, il ",
        { expected: "rencontra", hint: "rencontrer" },
        " bientôt des hommes d’armes qui ",
        { expected: "paraissaient", hint: "paraître" },
        " le défier du regard.",
      ],
      [
        "Mais rien ne le ",
        { expected: "détourna", hint: "détourner" },
        " de son but : il ",
        { expected: "voulait", hint: "vouloir" },
        " ",
        { expected: "servir", hint: "servir" },
        " le roi.",
      ],
    ],
  ),
  text(
    "candide",
    "Candide",
    "Voltaire",
    "Candide ou l’Optimisme",
    [
      [
        "Il y ",
        { expected: "avait", hint: "avoir" },
        " en Westphalie, dans le château de M. le baron, un jeune garçon",
      ],
      [
        "à qui la nature ",
        { expected: "avait", hint: "avoir" },
        " ",
        { expected: "donné", hint: "donner" },
        " les mœurs les plus douces.",
      ],
      [
        "Sa physionomie ",
        { expected: "annonçait", hint: "annoncer" },
        " son âme. Il ",
        { expected: "avait", hint: "avoir" },
        " le jugement assez droit,",
      ],
      [
        "avec l’esprit le plus simple ; c’est, je ",
        { expected: "crois", hint: "croire" },
        ", pour cette raison qu’on le ",
        { expected: "nommait", hint: "nommer" },
        " Candide.",
      ],
      [
        "Les anciens domestiques du château ",
        { expected: "soupçonnaient", hint: "soupçonner" },
        " qu’il ",
        { expected: "était", hint: "être" },
        " le fils de la sœur de monsieur le baron.",
      ],
    ],
  ),
  text(
    "bourgeois-gentilhomme",
    "Le Bourgeois gentilhomme",
    "Molière",
    "Le Bourgeois gentilhomme",
    [
      [
        "Monsieur Jourdain ",
        { expected: "voulait", hint: "vouloir" },
        " à toute force ",
        { expected: "devenir", hint: "devenir" },
        " un homme de qualité.",
      ],
      [
        "Il ",
        { expected: "prenait", hint: "prendre" },
        " des leçons de musique, de danse et de philosophie,",
      ],
      [
        "et il ",
        { expected: "croyait", hint: "croire" },
        " que l’habit ",
        { expected: "ferait", hint: "faire" },
        " le gentilhomme.",
      ],
      [
        "Ses maîtres le ",
        { expected: "flattaient", hint: "flatter" },
        ", car ils ",
        { expected: "vivaient", hint: "vivre" },
        " de ses fantaisies.",
      ],
      [
        "Sa femme, elle, ",
        { expected: "riait", hint: "rire" },
        " sous cape et lui ",
        { expected: "disait", hint: "dire" },
        " ses vérités.",
      ],
    ],
  ),
  text(
    "tour-du-monde",
    "Le Tour du monde en quatre-vingts jours",
    "Jules Verne",
    "Le Tour du monde en quatre-vingts jours",
    [
      [
        "Phileas Fogg ",
        { expected: "vivait", hint: "vivre" },
        " à Londres. Chaque jour, il ",
        { expected: "allait", hint: "aller" },
        " au Reform-Club.",
      ],
      [
        "Un soir, il ",
        { expected: "paria", hint: "parier" },
        " qu’il ",
        { expected: "ferait", hint: "faire" },
        " le tour du monde en quatre-vingts jours.",
      ],
      [
        "Son domestique Passepartout ",
        { expected: "dut", hint: "devoir" },
        " ",
        { expected: "préparer", hint: "préparer" },
        " le départ en toute hâte.",
      ],
      [
        "Ils ",
        { expected: "quittèrent", hint: "quitter" },
        " l’Angleterre et ",
        { expected: "traversèrent", hint: "traverser" },
        " les mers et les continents.",
      ],
      [
        "Rien ne ",
        { expected: "devait", hint: "devoir" },
        " les ",
        { expected: "arrêter", hint: "arrêter" },
        ", pas même les imprévus du voyage.",
      ],
    ],
  ),
  text(
    "parure",
    "La Parure",
    "Guy de Maupassant",
    "Contes",
    [
      [
        "Elle ",
        { expected: "était", hint: "être" },
        " une de ces jolies et charmantes filles, nées comme par une erreur du destin",
      ],
      [
        "dans une famille d’employés. Elle n’",
        { expected: "avait", hint: "avoir" },
        " pas de dot, pas d’espérances,",
      ],
      [
        "aucun moyen d’",
        { expected: "être", hint: "être" },
        " ",
        { expected: "connue", hint: "connaître" },
        ", ",
        { expected: "comprise", hint: "comprendre" },
        ", ",
        { expected: "aimée", hint: "aimer" },
        ".",
      ],
      [
        "Elle se ",
        { expected: "laissa", hint: "laisser" },
        " ",
        { expected: "marier", hint: "marier" },
        " avec un petit commis du ministère.",
      ],
      [
        "Elle ",
        { expected: "souffrait", hint: "souffrir" },
        " sans cesse, se ",
        { expected: "sentant", hint: "sentir" },
        " née pour toutes les délicatesses.",
      ],
    ],
  ),
  text(
    "mare-diable",
    "La Mare au diable",
    "George Sand",
    "La Mare au diable",
    [
      [
        "Le laboureur ",
        { expected: "avançait", hint: "avancer" },
        " lentement dans le sillon. Ses bœufs ",
        { expected: "tiraient", hint: "tirer" },
        " la charrue",
      ],
      [
        "avec une force tranquille. La terre ",
        { expected: "s’ouvrait", hint: "ouvrir" },
        " sous le fer,",
      ],
      [
        "et l’odeur des champs ",
        { expected: "montait", hint: "monter" },
        " dans l’air du soir.",
      ],
      [
        "Il ",
        { expected: "pensait", hint: "penser" },
        " à sa journée, à ses enfants, à la fatigue qui ",
        { expected: "venait", hint: "venir" },
        ".",
      ],
      [
        "Pourtant il ",
        { expected: "aimait", hint: "aimer" },
        " ce travail qui le ",
        { expected: "tenait", hint: "tenir" },
        " proche de la nature.",
      ],
    ],
  ),
  text(
    "pere-goriot",
    "Le Père Goriot",
    "Honoré de Balzac",
    "Le Père Goriot",
    [
      [
        "La maison Vauquer ",
        { expected: "accueillait", hint: "accueillir" },
        " des pensionnaires de toute sorte. Madame Vauquer ",
        { expected: "régnait", hint: "régner" },
        " sur sa pension",
      ],
      [
        "avec un œil attentif. Elle ",
        { expected: "comptait", hint: "compter" },
        " chaque sou et ",
        { expected: "surveillait", hint: "surveiller" },
        " chaque assiette.",
      ],
      [
        "Parmi les hôtes, le père Goriot ",
        { expected: "vivait", hint: "vivre" },
        " modestement, presque oublié.",
      ],
      [
        "Il ",
        { expected: "aimait", hint: "aimer" },
        " ses filles d’un amour sans mesure, et il ",
        { expected: "souffrait", hint: "souffrir" },
        " en silence.",
      ],
      [
        "Rastignac, jeune et ambitieux, ",
        { expected: "observait", hint: "observer" },
        " ce monde et ",
        { expected: "apprenait", hint: "apprendre" },
        " vite ses règles.",
      ],
    ],
  ),
  text(
    "rouge-noir",
    "Le Rouge et le Noir",
    "Stendhal",
    "Le Rouge et le Noir",
    [
      [
        "Julien ",
        { expected: "lisait", hint: "lire" },
        " avec passion. Il ",
        { expected: "rêvait", hint: "rêver" },
        " de ",
        { expected: "s’élever", hint: "élever" },
        " au-dessus de sa condition.",
      ],
      [
        "Dans la petite ville, chacun le ",
        { expected: "regardait", hint: "regarder" },
        " avec curiosité.",
      ],
      [
        "Il ",
        { expected: "travaillait", hint: "travailler" },
        " dur, car le savoir ",
        { expected: "était", hint: "être" },
        " sa seule arme.",
      ],
      [
        "Parfois la colère le ",
        { expected: "saisissait", hint: "saisir" },
        ", puis il se ",
        { expected: "reprenait", hint: "reprendre" },
        ".",
      ],
      [
        "Il ",
        { expected: "voulait", hint: "vouloir" },
        " ",
        { expected: "plaire", hint: "plaire" },
        " et ",
        { expected: "réussir", hint: "réussir" },
        ", coûte que coûte.",
      ],
    ],
  ),
  text(
    "cyrano",
    "Cyrano de Bergerac",
    "Edmond Rostand",
    "Cyrano de Bergerac",
    [
      [
        "Cyrano ",
        { expected: "avait", hint: "avoir" },
        " un grand nez, et plus grand encore le cœur.",
      ],
      [
        "Il ",
        { expected: "écrivait", hint: "écrire" },
        " des vers pour Roxane, mais il n’",
        { expected: "osait", hint: "oser" },
        " les ",
        { expected: "dire", hint: "dire" },
        " en son nom.",
      ],
      [
        "Sous le balcon, il ",
        { expected: "prêtait", hint: "prêter" },
        " sa voix à un autre,",
      ],
      [
        "et les mots ",
        { expected: "montaient", hint: "monter" },
        " dans la nuit comme une musique.",
      ],
      [
        "Il ",
        { expected: "aimait", hint: "aimer" },
        " sans ",
        { expected: "espérer", hint: "espérer" },
        " ",
        { expected: "être", hint: "être" },
        " ",
        { expected: "aimé", hint: "aimer" },
        " en retour.",
      ],
    ],
  ),
  text(
    "lac-lamartine",
    "Le Lac",
    "Alphonse de Lamartine",
    "Méditations poétiques",
    [
      [
        "Ainsi, toujours ",
        { expected: "poussés", hint: "pousser" },
        " vers de nouveaux rivages, ",
        { expected: "emportés", hint: "emporter" },
        " au néant,",
      ],
      [
        "pourrons-nous jamais, sur l’océan des âges, ",
        { expected: "jeter", hint: "jeter" },
        " l’ancre un seul jour ?",
      ],
      [
        "Ô lac ! l’année à peine a ",
        { expected: "fini", hint: "finir" },
        " sa carrière, et près des flots ",
        { expected: "chéris", hint: "chérir" },
        "",
      ],
      [
        "qu’elle ",
        { expected: "devait", hint: "devoir" },
        " ",
        { expected: "revoir", hint: "revoir" },
        ", regarde ! je ",
        { expected: "viens", hint: "venir" },
        " seul ",
        { expected: "m’asseoir", hint: "asseoir" },
        " sur cette pierre.",
      ],
      [
        "Tu ",
        { expected: "mugissais", hint: "mugir" },
        " ainsi sous ces roches profondes ; ainsi tu te ",
        { expected: "brisais", hint: "briser" },
        " sur leurs flancs déchirés.",
      ],
    ],
  ),
  text(
    "misérables-cosette",
    "Les Misérables — Cosette",
    "Victor Hugo",
    "Les Misérables",
    [
      [
        "Cosette ",
        { expected: "était", hint: "être" },
        " petite, maigre et pâle. Elle ",
        { expected: "travaillait", hint: "travailler" },
        " sans relâche chez les Thénardier.",
      ],
      [
        "On la ",
        { expected: "chargeait", hint: "charger" },
        " de toutes les besognes. Elle ",
        { expected: "balayait", hint: "balayer" },
        ", elle ",
        { expected: "portait", hint: "porter" },
        " de l’eau,",
      ],
      [
        "elle ",
        { expected: "servait", hint: "servir" },
        " à table, et personne ne lui ",
        { expected: "souriait", hint: "sourire" },
        ".",
      ],
      [
        "La nuit, elle ",
        { expected: "tremblait", hint: "trembler" },
        " dans le noir de la forêt,",
      ],
      [
        "jusqu’au jour où une main bienveillante ",
        { expected: "vint", hint: "venir" },
        " la ",
        { expected: "sauver", hint: "sauver" },
        ".",
      ],
    ],
  ),
  text(
    "chat-botte",
    "Le Chat botté",
    "Charles Perrault",
    "Contes de ma mère l’Oye",
    [
      [
        "Un meunier ne ",
        { expected: "laissa", hint: "laisser" },
        " pour tous biens à ses trois enfants que son moulin, son âne et son chat.",
      ],
      [
        "Le partage ",
        { expected: "fut", hint: "être" },
        " bientôt ",
        { expected: "fait", hint: "faire" },
        ". Le cadet ",
        { expected: "eut", hint: "avoir" },
        " le chat.",
      ],
      [
        "Il ",
        { expected: "était", hint: "être" },
        " bien triste. « Mes frères, ",
        { expected: "dit", hint: "dire" },
        "-il, pourront ",
        { expected: "gagner", hint: "gagner" },
        " leur vie,",
      ],
      [
        "mais pour moi, dès que j’",
        { expected: "aurai", hint: "avoir" },
        " ",
        { expected: "mangé", hint: "manger" },
        " mon chat, il faudra que je ",
        { expected: "meure", hint: "mourir" },
        " de faim. »",
      ],
      [
        "Le Chat, qui ",
        { expected: "entendait", hint: "entendre" },
        " ces paroles, lui ",
        { expected: "dit", hint: "dire" },
        " d’un air assuré : « Ne vous ",
        { expected: "affligez", hint: "affliger" },
        " point. »",
      ],
    ],
  ),
  text(
    "loup-agneau",
    "Le Loup et l’Agneau",
    "Jean de La Fontaine",
    "Fables",
    [
      [
        "La raison du plus fort ",
        { expected: "est", hint: "être" },
        " toujours la meilleure : nous l’",
        { expected: "allons", hint: "aller" },
        " ",
        { expected: "montrer", hint: "montrer" },
        " tout à l’heure.",
      ],
      [
        "Un Agneau se ",
        { expected: "désaltérait", hint: "désaltérer" },
        " dans le courant d’une onde pure.",
      ],
      [
        "Un Loup ",
        { expected: "survient", hint: "survenir" },
        " à jeun, qui ",
        { expected: "cherchait", hint: "chercher" },
        " aventure,",
      ],
      [
        "et que la faim en ces lieux ",
        { expected: "attirait", hint: "attirer" },
        ". « Qui te ",
        { expected: "rend", hint: "rendre" },
        " si hardi de ",
        { expected: "troubler", hint: "troubler" },
        " mon breuvage ? »",
      ],
      [
        "L’Agneau ",
        { expected: "répondit", hint: "répondre" },
        " : « Sire, que Votre Majesté ne se ",
        { expected: "mette", hint: "mettre" },
        " pas en colère. »",
      ],
    ],
  ),
  text(
    "lievre-tortue",
    "Le Lièvre et la Tortue",
    "Jean de La Fontaine",
    "Fables",
    [
      [
        "Rien ne ",
        { expected: "sert", hint: "servir" },
        " de ",
        { expected: "courir", hint: "courir" },
        " ; il ",
        { expected: "faut", hint: "falloir" },
        " ",
        { expected: "partir", hint: "partir" },
        " à point.",
      ],
      [
        "Le Lièvre et la Tortue en ",
        { expected: "sont", hint: "être" },
        " un témoignage. « Gageons, ",
        { expected: "dit", hint: "dire" },
        " celle-ci, que vous ne m’",
        { expected: "atteindrez", hint: "atteindre" },
        " point. »",
      ],
      [
        "— « Point ? ",
        { expected: "reprit", hint: "reprendre" },
        " l’animal léger. Êtes-vous sage ? » Il se ",
        { expected: "mit", hint: "mettre" },
        " à ",
        { expected: "rire", hint: "rire" },
        ".",
      ],
      [
        "Pourtant la Tortue ",
        { expected: "avança", hint: "avancer" },
        " sans ",
        { expected: "s’arrêter", hint: "arrêter" },
        ", pas à pas, vers le but.",
      ],
      [
        "Le Lièvre ",
        { expected: "s’endormit", hint: "endormir" },
        " en route. Quand il ",
        { expected: "ouvrit", hint: "ouvrir" },
        " les yeux, elle ",
        { expected: "avait", hint: "avoir" },
        " déjà ",
        { expected: "gagné", hint: "gagner" },
        ".",
      ],
    ],
  ),
  text(
    "belle-au-bois",
    "La Belle au bois dormant",
    "Charles Perrault",
    "Contes de ma mère l’Oye",
    [
      [
        "Il ",
        { expected: "était", hint: "être" },
        " une fois un roi et une reine qui ",
        { expected: "étaient", hint: "être" },
        " si fâchés de n’avoir point d’enfants.",
      ],
      [
        "Enfin la reine ",
        { expected: "accoucha", hint: "accoucher" },
        " d’une fille. On ",
        { expected: "fit", hint: "faire" },
        " un beau baptême,",
      ],
      [
        "et l’on ",
        { expected: "invita", hint: "inviter" },
        " toutes les fées du pays pour qu’elles ",
        { expected: "fussent", hint: "être" },
        " marraines.",
      ],
      [
        "Une vieille fée, oubliée, ",
        { expected: "dit", hint: "dire" },
        " que la princesse se ",
        { expected: "percerait", hint: "percer" },
        " la main d’un fuseau.",
      ],
      [
        "Et la jeune fille ",
        { expected: "s’endormit", hint: "endormir" },
        " pour cent ans, jusqu’à ce qu’un prince ",
        { expected: "vînt", hint: "venir" },
        " rompre l’enchantement.",
      ],
    ],
  ),
  text(
    "albatros",
    "L’Albatros",
    "Charles Baudelaire",
    "Les Fleurs du Mal",
    [
      [
        "Souvent, pour ",
        { expected: "s’amuser", hint: "amuser" },
        ", les hommes d’équipage ",
        { expected: "prennent", hint: "prendre" },
        " des albatros, vastes oiseaux des mers,",
      ],
      [
        "qui ",
        { expected: "suivent", hint: "suivre" },
        ", indolents compagnons de voyage, le navire qui ",
        { expected: "glisse", hint: "glisser" },
        " sur les gouffres amers.",
      ],
      [
        "À peine les ",
        { expected: "a-t-on", hint: "avoir" },
        " ",
        { expected: "déposés", hint: "déposer" },
        " sur les planches,",
      ],
      [
        "que ces rois de l’azur ",
        { expected: "laissent", hint: "laisser" },
        " piteusement ",
        { expected: "traîner", hint: "traîner" },
        " leurs grandes ailes blanches comme des avirons.",
      ],
      [
        "Ce voyageur ailé, comme il ",
        { expected: "est", hint: "être" },
        " gauche et veule ! Lui qui ",
        { expected: "était", hint: "être" },
        " si beau dans le ciel ",
        { expected: "devient", hint: "devenir" },
        " comique et laid.",
      ],
    ],
  ),
] as const;

function metaFor(id: string): TextMeta {
  const meta = TEXT_META[id];
  if (!meta) {
    return { difficulty: "moyen", glossary: [] };
  }
  return meta;
}

export const CLASSIC_CLOZE_TEXTS: ClassicClozeText[] = CLASSIC_CLOZE_TEXTS_RAW.map((raw) =>
  enrichText(raw, metaFor(raw.id)),
).sort(
  (a, b) =>
    CLASSIC_CLOZE_DIFFICULTY_ORDER.indexOf(a.difficulty) -
      CLASSIC_CLOZE_DIFFICULTY_ORDER.indexOf(b.difficulty) ||
    a.title.localeCompare(b.title, "fr"),
);

export function listClassicClozeTexts(): Array<{
  id: string;
  title: string;
  author: string;
  work: string;
  paragraphCount: number;
  difficulty: ClassicClozeDifficulty;
}> {
  return CLASSIC_CLOZE_TEXTS.map((t) => ({
    id: t.id,
    title: t.title,
    author: t.author,
    work: t.work,
    paragraphCount: t.paragraphs.length,
    difficulty: t.difficulty,
  }));
}

export function getClassicClozeText(id: string): ClassicClozeText | undefined {
  return CLASSIC_CLOZE_TEXTS.find((t) => t.id === id);
}

export function blankCountInParagraphs(paragraphs: ClassicClozeParagraph[]): number {
  let n = 0;
  for (const p of paragraphs) {
    for (const s of p.segments) if (s.type === "blank") n += 1;
  }
  return n;
}

/** Glossary entries whose term appears in the given paragraphs (prose or blanks). */
export function glossaryForParagraphs(
  text: ClassicClozeText,
  paragraphs: ClassicClozeParagraph[],
): ClassicClozeGloss[] {
  if (text.glossary.length === 0) return [];
  const haystack = paragraphs
    .flatMap((p) =>
      p.segments.map((s) =>
        s.type === "text" ? s.value : `${s.blank.expected} ${s.blank.hint}`,
      ),
    )
    .join(" ")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");

  return text.glossary.filter((g) => haystack.includes(foldKey(g.term)));
}
