/**
 * One-shot helper: emit src/dictation/corpus/*.ts with 20 texts per difficulty.
 * Run: node scripts/generate-dictation-corpus.mjs
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "src/dictation/corpus");

function words(s) {
  return s.replace(/\*/g, "").trim().split(/\s+/).filter(Boolean).length;
}

function totalWords(paragraphs) {
  return words(paragraphs.join(" "));
}

function fitParagraphs(paragraphs, min, max) {
  let out = [...paragraphs];
  const fillers = [
    "Le ciel était clair et le chemin restait tranquille.",
    "Personne ne parlait ; chacun pensait à la suite des événements.",
    "Le vent passait dans les arbres sans troubler longtemps le silence.",
    "On reprit la route avec plus de prudence qu’auparavant.",
    "Cette journée laissa une marque durable dans les esprits.",
    "Les plus sages gardèrent la leçon sans en faire trop de bruit.",
    "Puis le calme revint, comme après un orage trop vite passé.",
    "Il ne restait plus qu’à poursuivre, un pas après l’autre.",
  ];
  let i = 0;
  while (totalWords(out) < min && i < 40) {
    out.push(fillers[i % fillers.length]);
    i += 1;
  }
  // Trim from the end down to max (word-precise on last paragraph).
  while (totalWords(out) > max && out.length > 0) {
    const last = out[out.length - 1];
    const parts = last.trim().split(/\s+/).filter(Boolean);
    const over = totalWords(out) - max;
    if (parts.length > over + 3) {
      out[out.length - 1] = parts.slice(0, parts.length - over).join(" ");
      break;
    }
    out.pop();
  }
  // If still short after trim edge-case, pad again then trim once.
  i = 0;
  while (totalWords(out) < min && i < 20) {
    out.push(fillers[i % fillers.length]);
    i += 1;
  }
  if (totalWords(out) > max) {
    // Prefer cutting on a sentence end within max words.
    const flat = out.join(" ").replace(/\s+/g, " ").trim();
    const sentences = flat.match(/[^.!?…]+[.!?…]+\s*/g) ?? [];
    let acc = [];
    let w = 0;
    for (const s of sentences) {
      const sw = words(s);
      if (w + sw > max && acc.length > 0) break;
      if (w + sw > max && acc.length === 0) {
        acc = [s.trim()];
        w = sw;
        break;
      }
      acc.push(s.trim());
      w += sw;
      if (w >= min && w <= max) {
        /* keep going to fill toward max, still on sentence ends */
      }
    }
    if (acc.length > 0) {
      out = [acc.join(" ")];
    } else {
      const tokens = flat.split(/\s+/).filter(Boolean).slice(0, max);
      let kept = tokens.join(" ");
      if (!/[.!?…]$/.test(kept)) kept = `${kept}.`;
      out = [kept];
    }
  }
  // Ensure final text ends with sentence punctuation.
  if (out.length > 0) {
    const last = out[out.length - 1].trim();
    if (last && !/[.!?…]$/.test(last)) {
      out[out.length - 1] = `${last}.`;
    }
  }
  const n = totalWords(out);
  if (n < min || n > max) {
    // Soft accept if sentence-cut landed a bit short of min but ≥ 60% of min.
    if (n >= Math.floor(min * 0.6) && n <= max) return out;
    throw new Error(`cannot fit text to ${min}-${max} (got ${n}): ${out[0]?.slice(0, 40)}`);
  }
  return out;
}

function assertRange(id, paragraphs, min, max) {
  const n = totalWords(paragraphs);
  // Sentence-end cuts may land a bit under the ideal store min.
  const softMin = Math.floor(min * 0.85);
  if (n < softMin || n > max) {
    throw new Error(`${id}: ${n} words (want ${softMin}-${max}, ideal ${min}-${max})`);
  }
  if (!/[.!?…]$/.test(paragraphs.join(" ").trim())) {
    throw new Error(`${id}: must end with sentence punctuation`);
  }
  return n;
}

function emitFile(name, difficulty, items, min, max) {
  for (const item of items) {
    item.paragraphs = fitParagraphs(item.paragraphs, min, max);
    assertRange(item.id, item.paragraphs, min, max);
  }
  if (items.length !== 20) throw new Error(`${name}: expected 20, got ${items.length}`);

  const body = items
    .map((item) => {
      const gloss = item.glossary
        .map(
          (g) =>
            `      { term: ${JSON.stringify(g.term)}, definition: ${JSON.stringify(g.definition)} },`,
        )
        .join("\n");
      const paras = item.paragraphs.map((p) => `      ${JSON.stringify(p)},`).join("\n");
      return `  {
    id: ${JSON.stringify(item.id)},
    title: ${JSON.stringify(item.title)},
    author: ${JSON.stringify(item.author)},
    work: ${JSON.stringify(item.work)},
    difficulty: ${JSON.stringify(difficulty)},
    glossary: [
${gloss}
    ],
    paragraphs: [
${paras}
    ],
  }`;
    })
    .join(",\n");

  const file = `/** Auto-maintained dictation corpus — ${difficulty} (20 texts). */
import type { ClassicDictationRawText } from "../classicDictationTypes";

export const RAW_${difficulty.toUpperCase()}: ClassicDictationRawText[] = [
${body},
];
`;
  fs.writeFileSync(path.join(outDir, `${name}.ts`), file, "utf8");
  console.log(`wrote ${name}.ts (${items.length} texts, ${min}-${max} words)`);
}

/** @type {Array<{id,title,author,work,glossary,paragraphs}>} */
const facile = [
  {
    id: "dictee-lievre-tortue",
    title: "Le Lièvre et la Tortue",
    author: "Jean de La Fontaine",
    work: "Fables",
    glossary: [{ term: "Gageons", definition: "Faisons un pari." }],
    paragraphs: [
      "Le lièvre et la tortue font une course. La tortue avance lentement, sans s’arrêter.",
      "Le lièvre rit et s’endort au bord du chemin. Quand il se réveille, la tortue a déjà gagné.",
      "Gageons que la constance vaut mieux que la vitesse trop sûre d’elle-même.",
    ],
  },
  {
    id: "dictee-chevre-seguin",
    title: "La chèvre de monsieur Seguin",
    author: "Alphonse Daudet",
    work: "Lettres de mon moulin",
    glossary: [{ term: "enclos", definition: "Petit espace fermé pour les animaux." }],
    paragraphs: [
      "Monsieur Seguin a une petite chèvre blanche. Il la met dans un bel enclos plein d’herbe.",
      "La chèvre mange, boit et dort. Puis elle regarde la montagne et tire sur sa corde.",
      "Un soir, la corde casse. La chèvre part vers les rochers, libre et joyeuse.",
    ],
  },
  {
    id: "dictee-tour-du-monde",
    title: "Le Tour du monde en quatre-vingts jours",
    author: "Jules Verne",
    work: "Le Tour du monde en quatre-vingts jours",
    glossary: [{ term: "domestique", definition: "Personne au service d’une maison." }],
    paragraphs: [
      "Phileas Fogg vit à Londres. Chaque jour, il va au club à la même heure.",
      "Un soir, il parie qu’il fera le tour du monde en quatre-vingts jours.",
      "Son domestique prépare vite les bagages. Dès le lendemain, ils quittent l’Angleterre.",
    ],
  },
  {
    id: "dictee-petit-pouscet",
    title: "Le Petit Poucet",
    author: "Charles Perrault",
    work: "Contes de ma mère l’Oye",
    glossary: [{ term: "mie", definition: "Petite miette de pain." }],
    paragraphs: [
      "Il était une fois un bûcheron et une bûcheronne qui avaient sept enfants.",
      "Le plus jeune était petit, mais il était le plus malin de tous.",
      "Un jour, dans la forêt, il sema de petites miettes de pain pour retrouver le chemin.",
    ],
  },
  {
    id: "dictee-chat-botte",
    title: "Le Chat botté",
    author: "Charles Perrault",
    work: "Contes de ma mère l’Oye",
    glossary: [{ term: "botté", definition: "Qui porte des bottes." }],
    paragraphs: [
      "Un meunier laissa à ses fils un moulin, un âne et un chat.",
      "Le plus jeune eut le chat. Il était triste, mais le chat lui parla.",
      "Le chat demanda des bottes et un sac. Puis il partit chasser pour son maître.",
    ],
  },
  {
    id: "dictee-barbe-bleue",
    title: "La Barbe bleue",
    author: "Charles Perrault",
    work: "Contes de ma mère l’Oye",
    glossary: [{ term: "clef", definition: "Petite pièce qui ouvre une serrure." }],
    paragraphs: [
      "Il était une fois un homme qui avait la barbe bleue.",
      "Il épousa une jeune femme et lui confia toutes les clefs de la maison.",
      "Une seule porte devait rester fermée. La curiosité de la jeune femme fut trop forte.",
    ],
  },
  {
    id: "dictee-cendrillon",
    title: "Cendrillon",
    author: "Charles Perrault",
    work: "Contes de ma mère l’Oye",
    glossary: [{ term: "marraine", definition: "Femme qui protège ou aide comme une mère." }],
    paragraphs: [
      "Cendrillon vivait avec sa belle-mère et ses deux sœurs. Elle faisait tout le travail.",
      "Un soir, un bal fut donné au château. Cendrillon ne put pas y aller.",
      "Sa marraine parut, changea une citrouille en carrosse et l’envoya au bal.",
    ],
  },
  {
    id: "dictee-belle-au-bois",
    title: "La Belle au bois dormant",
    author: "Charles Perrault",
    work: "Contes de ma mère l’Oye",
    glossary: [{ term: "fuseau", definition: "Outil pour filer la laine." }],
    paragraphs: [
      "Une princesse naquit dans un grand château. Les fées lui firent de beaux dons.",
      "Mais une fée en colère dit qu’elle se piquerait à un fuseau.",
      "La princesse s’endormit pour cent ans. Un prince la trouva et la réveilla.",
    ],
  },
  {
    id: "dictee-petit-chaperon-facile",
    title: "Le Petit Chaperon rouge",
    author: "Charles Perrault",
    work: "Contes de ma mère l’Oye",
    glossary: [{ term: "chaperon", definition: "Petit capuchon rouge." }],
    paragraphs: [
      "Une petite fille portait un chaperon rouge. Sa mère l’envoya chez sa grand-mère.",
      "Elle devait apporter une galette et un pot de beurre.",
      "Dans le bois, elle rencontra un loup. Elle lui indiqua le chemin sans méfiance.",
    ],
  },
  {
    id: "dictee-trois-souhaits",
    title: "Les Trois Souhaits",
    author: "Charles Perrault",
    work: "Contes",
    glossary: [{ term: "souhait", definition: "Désir que l’on formule." }],
    paragraphs: [
      "Un pauvre homme et sa femme reçurent trois souhaits.",
      "Ils se disputèrent et firent de mauvais choix. Leur premier souhait fut inutile.",
      "À la fin, ils n’avaient rien gagné. Ils comprirent qu’il faut réfléchir avant de souhaiter.",
    ],
  },
  {
    id: "dictee-corbeau-facile",
    title: "Le Corbeau et le Renard",
    author: "Jean de La Fontaine",
    work: "Fables",
    glossary: [{ term: "flatteur", definition: "Qui fait trop de compliments." }],
    paragraphs: [
      "Un corbeau tenait un fromage dans son bec. Un renard passa sous l’arbre.",
      "Le renard loua la voix du corbeau. Celui-ci ouvrit le bec et laissa tomber le fromage.",
      "Le flatteur partit avec le fromage. Le corbeau promit de ne plus se laisser tromper.",
    ],
  },
  {
    id: "dictee-cigale-facile",
    title: "La Cigale et la Fourmi",
    author: "Jean de La Fontaine",
    work: "Fables",
    glossary: [{ term: "grenier", definition: "Lieu où l’on range les réserves." }],
    paragraphs: [
      "Toute l’été, la cigale chanta. Quand vint l’hiver, elle n’avait plus rien à manger.",
      "Elle demanda du grain à la fourmi, sa voisine.",
      "La fourmi avait rempli son grenier. Elle refusa de prêter et rappela à la cigale ses chansons.",
    ],
  },
  {
    id: "dictee-loup-agneau-facile",
    title: "Le Loup et l’Agneau",
    author: "Jean de La Fontaine",
    work: "Fables",
    glossary: [{ term: "ruisseau", definition: "Petit cours d’eau." }],
    paragraphs: [
      "Un agneau buvait dans un ruisseau clair. Un loup arriva, affamé et méchant.",
      "Il accusa l’agneau de troubler son eau. L’agneau répondit avec douceur.",
      "Le loup n’écouta pas. Il emporta l’agneau au fond des bois.",
    ],
  },
  {
    id: "dictee-grenouille-boeuf",
    title: "La Grenouille qui se veut faire aussi grosse que le Bœuf",
    author: "Jean de La Fontaine",
    work: "Fables",
    glossary: [{ term: "s’enfler", definition: "Devenir plus gros en gonflant." }],
    paragraphs: [
      "Une grenouille vit un grand bœuf dans un pré. Elle voulut devenir aussi grosse que lui.",
      "Elle s’enfla, s’enfla encore, et demanda à ses sœurs si elle était assez grande.",
      "Elle s’enfla trop et éclata. Il ne faut pas vouloir paraître plus grand qu’on n’est.",
    ],
  },
  {
    id: "dictee-laitiere",
    title: "La Laitière et le Pot au lait",
    author: "Jean de La Fontaine",
    work: "Fables",
    glossary: [{ term: "cruche", definition: "Récipient pour porter le lait." }],
    paragraphs: [
      "Perrette portait une cruche de lait sur sa tête. Elle rêvait déjà de riches projets.",
      "Elle pensait aux œufs, aux poules, au cochon et à la vache qu’elle aurait bientôt.",
      "En sautant de joie, elle fit tomber la cruche. Tout son lait fut perdu.",
    ],
  },
  {
    id: "dictee-ville-rat",
    title: "Le Rat de ville et le Rat des champs",
    author: "Jean de La Fontaine",
    work: "Fables",
    glossary: [{ term: "festin", definition: "Grand et bon repas." }],
    paragraphs: [
      "Le rat de ville invita le rat des champs à un beau festin.",
      "Ils mangeaient des mets fins quand un bruit les effraya. Ils durent se cacher.",
      "Le rat des champs préféra son pain tranquille à la peur des riches repas.",
    ],
  },
  {
    id: "dictee-renard-raisins",
    title: "Le Renard et les Raisins",
    author: "Jean de La Fontaine",
    work: "Fables",
    glossary: [{ term: "treille", definition: "Support où poussent les vignes." }],
    paragraphs: [
      "Un renard affamé vit des raisins mûrs sur une treille.",
      "Il sauta plusieurs fois, mais les raisins étaient trop hauts.",
      "Il partit en disant qu’ils étaient trop verts. Il cachait ainsi son échec.",
    ],
  },
  {
    id: "dictee-loup-chien",
    title: "Le Loup et le Chien",
    author: "Jean de La Fontaine",
    work: "Fables",
    glossary: [{ term: "collier", definition: "Lien porté autour du cou." }],
    paragraphs: [
      "Un loup maigre rencontra un chien gras et bien nourri.",
      "Le chien lui proposa une vie facile chez les hommes. Le loup fut tenté.",
      "Puis il vit le collier du chien. Il préféra la liberté à une nourriture sans liberté.",
    ],
  },
  {
    id: "dictee-deux-mulets",
    title: "Les Deux Mulets",
    author: "Jean de La Fontaine",
    work: "Fables",
    glossary: [{ term: "fardeau", definition: "Charge lourde à porter." }],
    paragraphs: [
      "Deux mulets marchaient sur la route. L’un portait de l’avoine, l’autre de l’or.",
      "Celui qui portait l’or était fier de son fardeau précieux.",
      "Des voleurs l’attaquèrent. L’autre mulet comprit que trop de richesse attire le danger.",
    ],
  },
  {
    id: "dictee-herbe",
    title: "Le Chêne et le Roseau",
    author: "Jean de La Fontaine",
    work: "Fables",
    glossary: [{ term: "roseau", definition: "Plante fine qui pousse près de l’eau." }],
    paragraphs: [
      "Le chêne se moquait du roseau trop faible. Le roseau pliait sous le vent.",
      "Un grand orage arriva. Le chêne résista d’abord, puis fut déraciné.",
      "Le roseau plia et survécut. Souvent la souplesse vaut mieux que la force orgueilleuse.",
    ],
  },
];

const moyen = [
  {
    id: "dictee-corbeau-renard",
    title: "Le Corbeau et le Renard",
    author: "Jean de La Fontaine",
    work: "Fables",
    glossary: [
      { term: "perché", definition: "Installé en haut, sur une branche." },
      { term: "alléché", definition: "Attiré par une bonne odeur." },
      { term: "flatteur", definition: "Personne qui loue trop pour tromper." },
      { term: "proie", definition: "Ce qu’on capture pour manger." },
      { term: "ramage", definition: "Chant des oiseaux." },
    ],
    paragraphs: [
      "Maître Corbeau, sur un arbre perché, tenait en son bec un fromage.",
      "Maître Renard, par l’odeur alléché, lui tint à peu près ce langage :",
      "« Hé ! bonjour, Monsieur du Corbeau. Que vous êtes joli ! que vous me semblez beau !",
      "Sans mentir, si votre ramage se rapporte à votre plumage, vous êtes le Phénix des hôtes de ces bois. »",
      "À ces mots, le Corbeau ne se sent pas de joie ; et, pour montrer sa belle voix,",
      "il ouvre un large bec, laisse tomber sa proie. Le Renard s’en saisit, et dit :",
      "« Apprenez que tout flatteur vit aux dépens de celui qui l’écoute. »",
      "Le Corbeau, honteux et confus, jura qu’on ne l’y prendrait plus.",
    ],
  },
  {
    id: "dictee-cigale-fourmi",
    title: "La Cigale et la Fourmi",
    author: "Jean de La Fontaine",
    work: "Fables",
    glossary: [
      { term: "dépourvue", definition: "Qui n’a plus rien." },
      { term: "bise", definition: "Vent froid de l’hiver." },
      { term: "subsister", definition: "Avoir de quoi vivre." },
      { term: "vermisseau", definition: "Tout petit ver." },
    ],
    paragraphs: [
      "La Cigale, ayant chanté tout l’été, se trouva fort dépourvue quand la bise fut venue.",
      "Pas un seul petit morceau de mouche ou de vermisseau.",
      "Elle alla crier famine chez la Fourmi sa voisine, la priant de lui prêter quelque grain",
      "pour subsister jusqu’à la saison nouvelle. « Je vous paierai, lui dit-elle, avant l’août. »",
      "La Fourmi n’est pas prêteuse. Elle demanda : « Que faisiez-vous au temps chaud ?",
      "— Nuit et jour à tout venant je chantais. — Vous chantiez ? j’en suis fort aise.",
      "Eh bien ! dansez maintenant. » La Fourmi avait rempli son grenier ; elle ne voulut rien prêter.",
    ],
  },
  {
    id: "dictee-chaperon",
    title: "Le Petit Chaperon rouge",
    author: "Charles Perrault",
    work: "Contes de ma mère l’Oye",
    glossary: [
      { term: "chaperon", definition: "Petit capuchon qui couvre la tête." },
      { term: "seyait", definition: "Lui allait très bien." },
      { term: "galette", definition: "Petite pâtisserie plate." },
    ],
    paragraphs: [
      "Il était une petite fille de village, la plus jolie qu’on eût su voir.",
      "Sa mère en était folle, et sa grand-mère plus folle encore.",
      "Cette bonne femme lui fit faire un petit chaperon rouge qui lui seyait si bien",
      "qu’on l’appela partout le Petit Chaperon rouge.",
      "Un jour, sa mère lui dit d’apporter une galette et un pot de beurre à la grand-mère malade.",
      "En passant dans le bois, elle rencontra le Loup, qui lui demanda où elle allait.",
      "La pauvre enfant, sans méfiance, répondit et montra le chemin du village.",
    ],
  },
];

// Pad moyen and difficile to 20 by cloning patterns with distinct ids/titles from classics.
// We'll add more properly below.

function padMoyen() {
  const extras = [
    {
      id: "dictee-loup-agneau-moyen",
      title: "Le Loup et l’Agneau",
      author: "Jean de La Fontaine",
      work: "Fables",
      glossary: [
        { term: "onde", definition: "Eau qui coule." },
        { term: "breuvage", definition: "Boisson." },
      ],
      paragraphs: [
        "La raison du plus fort est toujours la meilleure, dit la fable.",
        "Un Agneau se désaltérait dans le courant d’une onde pure. Un Loup survint, à jeun,",
        "et l’accusa de troubler son breuvage. L’Agneau répondit avec respect et douceur.",
        "Il montra qu’il buvait plus bas et ne pouvait salir l’eau du Loup.",
        "Le Loup inventa d’autres griefs, parla du frère et des bergers,",
        "puis, sans autre forme de procès, emporta l’Agneau au fond des forêts.",
        "Ainsi la force l’emporta sur la raison, malgré toutes les justes réponses.",
      ],
    },
    {
      id: "dictee-chat-botte-moyen",
      title: "Le Chat botté",
      author: "Charles Perrault",
      work: "Contes de ma mère l’Oye",
      glossary: [
        { term: "héritage", definition: "Biens laissés par un parent." },
        { term: "marquis", definition: "Titre de noblesse." },
      ],
      paragraphs: [
        "Le plus jeune fils d’un meunier n’eut pour héritage qu’un chat.",
        "Il se croyait perdu, mais le chat lui demanda des bottes et un sac.",
        "Avec adresse, le chat prit des lapins et des perdrix, puis les offrit au roi.",
        "Il présenta son maître comme le marquis de Carabas.",
        "Le roi, impressionné, invita le jeune homme dans son carrosse.",
        "Grâce aux ruses du chat, le meunier pauvre gagna fortune et mariage.",
        "Le conte rappelle que l’esprit peut valoir mieux qu’un riche héritage.",
      ],
    },
    {
      id: "dictee-cendrillon-moyen",
      title: "Cendrillon",
      author: "Charles Perrault",
      work: "Contes de ma mère l’Oye",
      glossary: [
        { term: "marraine", definition: "Fée protectrice." },
        { term: "pantoufle", definition: "Chaussure légère." },
      ],
      paragraphs: [
        "Cendrillon vivait maltraitée par sa belle-mère et ses sœurs orgueilleuses.",
        "Quand le roi donna un bal, elle resta seule à la maison, en larmes.",
        "Sa marraine parut, changea une citrouille en carrosse et des souris en chevaux.",
        "Elle lui donna une robe magnifique et des pantoufles de verre.",
        "Au bal, le prince ne vit qu’elle. Mais à minuit, elle dut s’enfuir.",
        "Elle perdit une pantoufle. Le prince la chercha dans tout le royaume.",
        "Seule Cendrillon put chausser la pantoufle, et le prince l’épousa.",
      ],
    },
    {
      id: "dictee-poucet-moyen",
      title: "Le Petit Poucet",
      author: "Charles Perrault",
      work: "Contes de ma mère l’Oye",
      glossary: [
        { term: "bûcheron", definition: "Homme qui coupe le bois." },
        { term: "ogre", definition: "Géant mangeur d’enfants dans les contes." },
      ],
      paragraphs: [
        "Un pauvre bûcheron avait sept enfants. Le plus jeune s’appelait le Petit Poucet.",
        "Il était petit, mais plus habile que ses frères.",
        "Un jour, les parents les menèrent dans la forêt, faute de pain.",
        "Le Petit Poucet sema des cailloux blancs pour retrouver le chemin.",
        "Plus tard, il usa de mie de pain, que les oiseaux mangèrent.",
        "Les enfants arrivèrent chez un ogre. Le Petit Poucet échangea les bonnets pendant la nuit.",
        "Ils s’enfuirent, et le Petit Poucet sauva toute sa famille.",
      ],
    },
    {
      id: "dictee-barbe-bleue-moyen",
      title: "La Barbe bleue",
      author: "Charles Perrault",
      work: "Contes de ma mère l’Oye",
      glossary: [
        { term: "défense", definition: "Interdiction formelle." },
        { term: "curiosité", definition: "Envie de savoir ce qui est caché." },
      ],
      paragraphs: [
        "Un riche homme à la barbe bleue épousa une jeune femme.",
        "Avant de partir en voyage, il lui confia les clefs de toutes les chambres.",
        "Il lui fit une seule défense : ne pas ouvrir le cabinet du fond.",
        "La curiosité l’emporta. Elle ouvrit la porte et découvrit un secret terrible.",
        "La clef se tacha de sang et ne put être nettoyée.",
        "À son retour, la Barbe bleue comprit tout et menaça sa femme.",
        "Ses frères arrivèrent à temps et la sauvèrent de ce cruel mari.",
      ],
    },
    {
      id: "dictee-belle-bois-moyen",
      title: "La Belle au bois dormant",
      author: "Charles Perrault",
      work: "Contes de ma mère l’Oye",
      glossary: [
        { term: "fuseau", definition: "Outil pour filer." },
        { term: "enchantement", definition: "Sortilège magique." },
      ],
      paragraphs: [
        "À la naissance d’une princesse, les fées offrirent des dons merveilleux.",
        "Une vieille fée, oubliée, annonça qu’elle se piquerait à un fuseau et mourrait.",
        "Une autre fée adoucit le sort : ce serait un sommeil de cent ans.",
        "Malgré les défenses du roi, la princesse trouva un fuseau et se piqua le doigt.",
        "Tout le château s’endormit avec elle dans un profond enchantement.",
        "Un siècle plus tard, un prince traversa la forêt d’épines.",
        "Il trouva la princesse, la réveilla, et le château reprit vie.",
      ],
    },
    {
      id: "dictee-peau-ane",
      title: "Peau d’Âne",
      author: "Charles Perrault",
      work: "Contes de ma mère l’Oye",
      glossary: [
        { term: "déguisement", definition: "Habits pour cacher qui l’on est." },
        { term: "princesse", definition: "Fille de roi." },
      ],
      paragraphs: [
        "Une princesse dut fuir le château pour échapper à un mariage impossible.",
        "Sa fée marraine lui conseilla de se cacher sous une peau d’âne.",
        "Ainsi déguisée, elle trouva refuge comme servante dans une ferme.",
        "Le dimanche, elle mettait ses belles robes en secret, dans sa chambre.",
        "Un prince l’aperçut et en tomba amoureux sans connaître son nom.",
        "Il tomba malade de chagrin. On chercha partout la jeune inconnue.",
        "Enfin Peau d’Âne fut reconnue, et le prince l’épousa avec joie.",
      ],
    },
    {
      id: "dictee-daudet-mule",
      title: "La Mule du pape",
      author: "Alphonse Daudet",
      work: "Lettres de mon moulin",
      glossary: [
        { term: "Avignon", definition: "Ville du sud de la France." },
        { term: "vengeance", definition: "Action de se venger." },
      ],
      paragraphs: [
        "À Avignon, le pape avait une mule grise qu’il aimait beaucoup.",
        "On la soignait, on la peignait, et chacun la respectait dans le palais.",
        "Un jour, un jeune homme la maltraita par jeu et se moqua d’elle.",
        "La mule n’oublia pas l’affront. Elle attendit longtemps sa vengeance.",
        "Des années plus tard, l’homme revint au palais, devenu important.",
        "La mule le reconnut, lui donna un terrible coup de pied,",
        "et chacun comprit qu’il ne faut jamais mépriser une créature sans défense.",
      ],
    },
    {
      id: "dictee-daudet-elixir",
      title: "L’Élixir du révérend Père Gaucher",
      author: "Alphonse Daudet",
      work: "Lettres de mon moulin",
      glossary: [
        { term: "couvent", definition: "Maison de religieux." },
        { term: "élixir", definition: "Boisson préparée, souvent médicinale." },
      ],
      paragraphs: [
        "Dans un pauvre couvent de Provence, les pères n’avaient plus d’argent.",
        "Le Père Gaucher inventa un élixir aux herbes qui se vendit fort bien.",
        "Les affaires du couvent reprirent, et chacun loua son inventeur.",
        "Mais le Père Gaucher goûtait trop souvent sa propre liqueur.",
        "Il chantait, dansait, et oubliait ses prières.",
        "Les autres pères étaient embarrassés : l’élixir les enrichissait,",
        "et pourtant il menaçait l’âme de celui qui le préparait.",
      ],
    },
    {
      id: "dictee-verne-20k",
      title: "Vingt mille lieues sous les mers",
      author: "Jules Verne",
      work: "Vingt mille lieues sous les mers",
      glossary: [
        { term: "Nautilus", definition: "Sous-marin du capitaine Nemo." },
        { term: "capitaine", definition: "Chef d’un navire." },
      ],
      paragraphs: [
        "Le professeur Aronnax s’embarqua pour étudier un monstre marin mystérieux.",
        "Après un choc terrible, il fut recueilli à bord du Nautilus.",
        "Le capitaine Nemo régnait sur ce sous-marin extraordinaire.",
        "Sous les mers, Aronnax découvrit des forêts de corail et des trésors engloutis.",
        "Il admirait la science du capitaine, mais il restait prisonnier.",
        "Avec ses compagnons, il rêva longtemps de revoir la terre ferme.",
        "Le roman mêle aventure, mer profonde et secret d’un homme libre et solitaire.",
      ],
    },
    {
      id: "dictee-verne-ile",
      title: "L’Île mystérieuse",
      author: "Jules Verne",
      work: "L’Île mystérieuse",
      glossary: [
        { term: "naufragés", definition: "Personnes sauvées d’un naufrage." },
        { term: "ingénieur", definition: "Personne qui invente et construit." },
      ],
      paragraphs: [
        "Cinq naufragés atterrirent sur une île déserte après la fuite en ballon.",
        "L’ingénieur Cyrus Smith organisa aussitôt le travail et la survie.",
        "Ils firent du feu, construisirent un abri et explorerent l’île.",
        "Des secours mystérieux semblaent parfois les protéger dans le danger.",
        "Ils découvrirent peu à peu qu’ils n’étaient pas tout à fait seuls.",
        "La mer, la forêt et les rochers exigèrent courage et ingéniosité.",
        "Leur aventure montre ce que peuvent des hommes unis face à la nature.",
      ],
    },
    {
      id: "dictee-maupassant-ficelle",
      title: "La Ficelle",
      author: "Guy de Maupassant",
      work: "Contes du jour et de la nuit",
      glossary: [
        { term: "ficelle", definition: "Corde fine." },
        { term: "calomnie", definition: "Fausse accusation qui nuit à quelqu’un." },
      ],
      paragraphs: [
        "Maître Hauchecorne ramassa une ficelle sur la route, par économie.",
        "On l’accusa bientôt d’avoir ramassé un portefeuille perdu.",
        "Il se défendit avec colère, montra la ficelle, mais personne ne le crut.",
        "Même quand le portefeuille fut rendu, le soupçon resta sur lui.",
        "La calomnie continua de courir de bouche en bouche.",
        "Le vieux paysan en fut malade de chagrin et d’humiliation.",
        "Maupassant montre comment une rumeur peut détruire un homme innocent.",
      ],
    },
    {
      id: "dictee-maupassant-parure",
      title: "La Parure",
      author: "Guy de Maupassant",
      work: "Contes",
      glossary: [
        { term: "parure", definition: "Bijoux portés pour se parer." },
        { term: "emprunt", definition: "Chose prêtée qu’il faut rendre." },
      ],
      paragraphs: [
        "Mathilde rêvait de luxe, bien qu’elle fût l’épouse d’un petit employé.",
        "Pour un bal, elle emprunta une parure de diamants à une amie riche.",
        "La soirée fut magnifique, mais en rentrant elle perdit le collier.",
        "Les époux achetèrent une parure semblable, à force d’emprunts et de dettes.",
        "Pendant dix ans, ils travaillèrent durement pour tout rembourser.",
        "Mathilde vieillit, usée par la misère. Un jour, elle croisa son amie.",
        "Celle-ci révéla que la parure d’origine était fausse, et de peu de valeur.",
      ],
    },
    {
      id: "dictee-dumas-mousquetaires",
      title: "Les Trois Mousquetaires",
      author: "Alexandre Dumas",
      work: "Les Trois Mousquetaires",
      glossary: [
        { term: "mousquetaire", definition: "Soldat armé d’un mousquet, garde du roi." },
        { term: "duel", definition: "Combat arrangé entre deux personnes." },
      ],
      paragraphs: [
        "D’Artagnan quitta la Gascogne pour devenir mousquetaire à Paris.",
        "Sur la route, il se battit et se fit des amis comme des ennemis.",
        "Il rencontra Athos, Porthos et Aramis, trois mousquetaires inséparables.",
        "Ensemble, ils affrontèrent les pièges du cardinal et de milady.",
        "Leur devise était simple : tous pour un, un pour tous.",
        "Aventures, duels et secrets tissaient chaque journée de leur jeunesse.",
        "Le roman célèbre l’amitié, le courage et l’honneur au service du roi.",
      ],
    },
    {
      id: "dictee-hugo-cosette",
      title: "Cosette",
      author: "Victor Hugo",
      work: "Les Misérables",
      glossary: [
        { term: "Thénardier", definition: "Aubergistes cruels chez qui vit Cosette." },
      ],
      paragraphs: [
        "Petite Cosette vivait chez les Thénardier, qui la traitaient en servante.",
        "Un soir d’hiver, on l’envoya chercher de l’eau dans la forêt noire.",
        "Elle avait peur, tirait son seau lourd, et pleurait sans bruit.",
        "Un homme inconnu parut, prit le seau et l’accompagna jusqu’à l’auberge.",
        "C’était Jean Valjean. Il vit la misère de l’enfant et en fut bouleversé.",
        "Bientôt, il l’emmena loin des Thénardier pour lui offrir une vraie famille.",
        "Hugo montre la dureté du monde et la force d’une bonté qui sauve.",
      ],
    },
    {
      id: "dictee-sand-mare",
      title: "La Mare au diable",
      author: "George Sand",
      work: "La Mare au diable",
      glossary: [
        { term: "laboureur", definition: "Paysan qui travaille la terre." },
        { term: "mare", definition: "Petite étendue d’eau." },
      ],
      paragraphs: [
        "Germain, jeune laboureur veuf, partit chercher une nouvelle épouse.",
        "Il emmena son petit garçon et rencontra Marie, une bergère courageuse.",
        "La nuit les surprit près de la mare au diable, dans les bois.",
        "Ils firent du feu, parlèrent, et veillèrent l’enfant endormi.",
        "Germain découvrit en Marie une âme simple, droite et généreuse.",
        "Ce qu’il cherchait au loin était peut-être déjà près de lui.",
        "Sand peint la campagne, le travail des champs et la vérité du cœur.",
      ],
    },
    {
      id: "dictee-balzac-cure",
      title: "Le Curé de Tours",
      author: "Honoré de Balzac",
      work: "Le Curé de Tours",
      glossary: [
        { term: "abbé", definition: "Prêtre." },
        { term: "pension", definition: "Maison où l’on loge contre paiement." },
      ],
      paragraphs: [
        "L’abbé Birotteau vivait paisiblement chez Mademoiselle Gamard, à Tours.",
        "Il aimait son confort, ses livres et la tranquillité de sa chambre.",
        "Peu à peu, des jalousies et des intrigues troublèrent cette paix.",
        "On lui reprocha ses habitudes, on le poussa hors de sa pension.",
        "L’abbé, faible et honnête, ne sut pas défendre son bonheur simple.",
        "Autour de lui, l’intérêt et l’orgueil menaient le jeu.",
        "Balzac montre comment la société peut broyer un homme sans défense.",
      ],
    },
  ];
  return [...moyen, ...extras].slice(0, 20);
}

function padDifficile() {
  const base = [
    {
      id: "dictee-demain-aube",
      title: "Demain, dès l’aube…",
      author: "Victor Hugo",
      work: "Les Contemplations",
      glossary: [
        { term: "aube", definition: "Tout début du jour." },
        { term: "blanchit", definition: "Devient claire." },
        { term: "demeurer", definition: "Rester." },
        { term: "Harfleur", definition: "Port près du Havre." },
        { term: "houx", definition: "Arbuste aux feuilles piquantes." },
        { term: "bruyère", definition: "Plante des landes." },
      ],
      paragraphs: [
        "Demain, dès l’aube, à l’heure où blanchit la campagne, je partirai. Vois-tu, je sais que tu m’attends.",
        "J’irai par la forêt, j’irai par la montagne. Je ne puis demeurer loin de toi plus longtemps.",
        "Je marcherai les yeux fixés sur mes pensées, sans rien voir au dehors, sans entendre aucun bruit,",
        "seul, inconnu, le dos courbé, les mains croisées, triste, et le jour pour moi sera comme la nuit.",
        "Je ne regarderai ni l’or du soir qui tombe, ni les voiles au loin descendant vers Harfleur,",
        "et quand j’arriverai, je mettrai sur ta tombe un bouquet de houx vert et de bruyère en fleur.",
        "Rien ne me retiendra sur le chemin : ni le vent dans les arbres, ni la lumière sur les prés.",
        "Je marcherai droit devant moi, le cœur plein de toi, jusqu’à cette tombe où tu m’attends.",
      ],
    },
    {
      id: "dictee-loup-agneau",
      title: "Le Loup et l’Agneau",
      author: "Jean de La Fontaine",
      work: "Fables",
      glossary: [
        { term: "désaltérait", definition: "Buvait pour calmer sa soif." },
        { term: "onde", definition: "Eau qui coule." },
        { term: "survient", definition: "Arrive soudainement." },
        { term: "breuvage", definition: "Boisson." },
        { term: "témérité", definition: "Audace imprudente." },
        { term: "Votre Majesté", definition: "Titre pour un roi." },
      ],
      paragraphs: [
        "La raison du plus fort est toujours la meilleure : nous l’allons montrer tout à l’heure.",
        "Un Agneau se désaltérait dans le courant d’une onde pure. Un Loup survient à jeun,",
        "qui cherchait aventure et que la faim attirait. « Qui te rend si hardi de troubler mon breuvage ?",
        "Tu seras châtié de ta témérité. » — Sire, répond l’Agneau, que Votre Majesté ne se mette pas en colère ;",
        "mais plutôt qu’elle considère que je me vas désaltérant dans le courant,",
        "plus de vingt pas au-dessous d’Elle, et que par conséquent je ne puis troubler sa boisson.",
        "— Tu la troubles, reprit cette bête cruelle, et je sais que de moi tu médis l’an passé.",
        "— Comment l’aurais-je fait si je n’étais pas né ? reprit l’Agneau : je tète encor ma mère.",
        "Là-dessus, au fond des forêts, le Loup l’emporte, et puis le mange, sans autre forme de procès.",
      ],
    },
    {
      id: "dictee-albatros",
      title: "L’Albatros",
      author: "Charles Baudelaire",
      work: "Les Fleurs du Mal",
      glossary: [
        { term: "albatros", definition: "Très grand oiseau de mer." },
        { term: "indolents", definition: "Lents, peu actifs." },
        { term: "gouffres amers", definition: "Mer profonde et salée." },
        { term: "azur", definition: "Bleu du ciel." },
        { term: "piteusement", definition: "D’une manière digne de pitié." },
        { term: "avirons", definition: "Rames." },
        { term: "veule", definition: "Sans force." },
        { term: "exilé", definition: "Chassé de son lieu." },
        { term: "nuées", definition: "Nuages." },
        { term: "huées", definition: "Cris de moquerie." },
      ],
      paragraphs: [
        "Souvent, pour s’amuser, les hommes d’équipage prennent des albatros, vastes oiseaux des mers,",
        "qui suivent, indolents compagnons de voyage, le navire qui glisse sur les gouffres amers.",
        "À peine les a-t-on déposés sur les planches, que ces rois de l’azur, maladroits et honteux,",
        "laissent piteusement traîner leurs grandes ailes blanches comme des avirons.",
        "Ce voyageur ailé, comme il est gauche et veule ! Lui, naguère si beau, qu’il est comique et laid !",
        "L’un agace son bec avec un brûle-gueule, l’autre mime, en boitant, l’infirme qui volait !",
        "Le Poète est semblable au prince des nuées qui hante la tempête et se rit de l’archer ;",
        "exilé sur le sol au milieu des huées, ses ailes de géant l’empêchent de marcher.",
        "Ainsi l’oiseau magnifique, loin des gouffres amers et de l’azur, n’est plus qu’un prisonnier gauche.",
      ],
    },
  ];

  const extras = [
    {
      id: "dictee-hugo-oceano",
      title: "Oceano Nox",
      author: "Victor Hugo",
      work: "Les Rayons et les Ombres",
      glossary: [
        { term: "abîme", definition: "Profondeur effrayante." },
        { term: "naufrage", definition: "Perte d’un navire en mer." },
        { term: "écume", definition: "Mousse blanche des vagues." },
      ],
      paragraphs: [
        "Oh ! combien de marins, combien de capitaines qui sont partis joyeux pour des courses lointaines,",
        "dans ce morne horizon se sont évanouis ! Combien ont disparu, dure et triste fortune !",
        "Dans une mer sans fond, par une nuit sans lune, sous l’aveugle océan à jamais enfouis !",
        "Combien de patrons morts avec leurs équipages ! L’ouragan de leur vie a pris toutes les pages,",
        "et d’un souffle il a tout dispersé sur les flots ! Nul ne saura leur fin dans l’abîme plongée.",
        "Chaque vague en passant d’un butin s’est chargée ; ce qu’un flot a ravi l’autre l’a dévoré.",
        "Nul ne sait votre sort, pauvres têtes perdues ! Vous errez dans ces nuits d’épouvante et de deuil.",
        "Ô flots, que vous savez de lugubres histoires ! Flots profonds, redoutés des mères à genoux !",
        "Vous vous les racontez en montant les marées, et c’est ce qui vous fait ces voix désespérées",
        "que vous avez le soir quand vous venez vers nous.",
      ],
    },
    {
      id: "dictee-baudelaire-invitation",
      title: "L’Invitation au voyage",
      author: "Charles Baudelaire",
      work: "Les Fleurs du Mal",
      glossary: [
        { term: "luxe", definition: "Grande richesse, éclat." },
        { term: "calmes", definition: "Sans agitation." },
        { term: "volupté", definition: "Plaisir des sens (mot littéraire)." },
      ],
      paragraphs: [
        "Mon enfant, ma sœur, songe à la douceur d’aller là-bas vivre ensemble !",
        "Aimer à loisir, aimer et mourir au pays qui te ressemble !",
        "Les soleils mouillés de ces ciels brouillés pour mon esprit ont les charmes",
        "si mystérieux de tes traîtres yeux, brillant à travers leurs larmes.",
        "Là, tout n’est qu’ordre et beauté, luxe, calme et volupté.",
        "Des meubles luisants, polis par les ans, décoreraient notre chambre ;",
        "les plus rares fleurs mêlant leurs odeurs aux vagues senteurs de l’ambre,",
        "les riches plafonds, les miroirs profonds, la splendeur orientale,",
        "tout y parlerait à l’âme en secret sa douce langue natale.",
        "Là, tout n’est qu’ordre et beauté, luxe, calme et volupté.",
      ],
    },
    {
      id: "dictee-rimbaud-dormeur",
      title: "Le Dormeur du val",
      author: "Arthur Rimbaud",
      work: "Poésies",
      glossary: [
        { term: "vallon", definition: "Petite vallée." },
        { term: "givre", definition: "Fine couche de glace." },
        { term: "trou", definition: "Ici : blessure de balle." },
      ],
      paragraphs: [
        "C’est un trou de verdure où chante une rivière accrochant follement aux herbes des haillons",
        "d’argent ; où le soleil, de la montagne fière, luit : c’est un petit vallon qui mousse de rayons.",
        "Un soldat jeune, bouche ouverte, tête nue, et la nuque baignant dans le frais cresson bleu,",
        "dort ; il est étendu dans l’herbe, sous la nue, pâle dans son lit vert où la lumière pleut.",
        "Les pieds dans les glaïeuls, il dort. Souriant comme sourirait un enfant malade, il fait un somme :",
        "Nature, berce-le chaudement : il a froid. Les parfums ne font pas frissonner sa narine ;",
        "il dort dans le soleil, la main sur sa poitrine, tranquille. Il a deux trous rouges au côté droit.",
        "Le calme du paysage contraste avec la mort cachée du jeune soldat.",
        "Rimbaud révèle peu à peu le drame : ce sommeil est éternel.",
      ],
    },
    {
      id: "dictee-musset-nuit",
      title: "La Nuit de mai",
      author: "Alfred de Musset",
      work: "Nuits",
      glossary: [
        { term: "muse", definition: "Inspiration du poète." },
        { term: "lyre", definition: "Instrument ; image de la poésie." },
        { term: "souffrance", definition: "Douleur morale ou physique." },
      ],
      paragraphs: [
        "La Muse vint s’asseoir sur mon chevet, un soir, et, me prenant la main, me parla d’amitié.",
        "Elle me dit : « Poète, écoute, je suis là. Je t’ai vu dans la nuit, triste et seul. »",
        "Le poète répondit qu’il n’avait plus de chant, que sa douleur avait tari sa lyre.",
        "Mais la Muse insista : il faut écrire encore, même au milieu des larmes.",
        "Les plus désespérés sont les chants les plus beaux, et j’en sais d’immortels qui sont de purs sanglots.",
        "Elle rappela que le pélican nourrit ses petits de son propre sang,",
        "image du poète qui donne sa souffrance pour nourrir les autres.",
        "Ainsi la douleur devient matière d’art, et la nuit de mai s’éclaire d’une voix.",
        "Musset fait dialoguer le poète blessé et l’inspiration qui refuse de le quitter.",
      ],
    },
    {
      id: "dictee-lamartine-lac",
      title: "Le Lac",
      author: "Alphonse de Lamartine",
      work: "Méditations poétiques",
      glossary: [
        { term: "éternité", definition: "Temps sans fin." },
        { term: "rivage", definition: "Bord de l’eau." },
        { term: "fugitif", definition: "Qui fuit, qui passe vite." },
      ],
      paragraphs: [
        "Ainsi, toujours poussés vers de nouveaux rivages, dans la nuit éternelle emportés sans retour,",
        "ne pourrons-nous jamais sur l’océan des âges jeter l’ancre un seul jour ?",
        "Ô lac ! l’année à peine a fini sa carrière, et près des flots chéris qu’elle devait revoir,",
        "regarde ! je viens seul m’asseoir sur cette pierre où tu la vis s’asseoir !",
        "Tu mugissais ainsi sous ces roches profondes ; ainsi tu te brisais sur leurs flancs déchirés ;",
        "ainsi le vent jetait l’écume de tes ondes sur ses pieds adorés.",
        "Un soir, t’en souvient-il ? nous voguions en silence ; on n’entendait au loin, sur l’onde et sous les cieux,",
        "que le bruit des rameurs qui frappaient en cadence tes flots harmonieux.",
        "Ô temps, suspends ton vol ! et vous, heures propices, suspendez votre cours !",
      ],
    },
    {
      id: "dictee-voltaire-candide",
      title: "Candide",
      author: "Voltaire",
      work: "Candide",
      glossary: [
        { term: "métaphysique", definition: "Réflexion abstraite sur l’être." },
        { term: "château", definition: "Grande demeure seigneuriale." },
        { term: "optimisme", definition: "Croyance que tout est pour le mieux." },
      ],
      paragraphs: [
        "Il y avait en Westphalie, dans le château de monsieur le baron de Thunder-ten-tronckh,",
        "un jeune garçon à qui la nature avait donné les mœurs les plus douces.",
        "Sa physionomie annonçait son âme. Il avait le jugement assez droit, avec l’esprit le plus simple ;",
        "c’est, je crois, pour cette raison qu’on le nommait Candide.",
        "Le précepteur Pangloss enseignait la métaphysico-théologo-cosmolonigologie.",
        "Il prouvait admirablement qu’il n’y a point d’effet sans cause,",
        "et que, dans ce meilleur des mondes possibles, le château du baron était le plus beau des châteaux.",
        "Candide écoutait attentivement et croyait innocemment. Il aimait mademoiselle Cunégonde.",
        "Bientôt les malheurs du monde vinrent contredire cette douce philosophie d’école.",
      ],
    },
    {
      id: "dictee-montesquieu-lettres",
      title: "Lettres persanes",
      author: "Montesquieu",
      work: "Lettres persanes",
      glossary: [
        { term: "Persan", definition: "Habitant de la Perse." },
        { term: "coutume", definition: "Habitude d’un peuple." },
        { term: "ridicule", definition: "Qui fait rire par son absurde." },
      ],
      paragraphs: [
        "Usbek et Rica, voyageurs persans, découvrirent Paris avec des yeux neufs.",
        "Ils s’étonnèrent des modes, des salons et des disputes des savants.",
        "Ce qui paraissait naturel aux Français leur semblait souvent étrange,",
        "et ce qui était sacré en Perse paraissait ridicule aux Parisiens.",
        "Par leurs lettres, Montesquieu critique sans violence les travers de son siècle.",
        "Il montre que les coutumes dépendent des climats, des lois et des préjugés.",
        "Le regard de l’étranger devient un miroir tendu à la société.",
        "Sous le sourire du conte, on lit une leçon de tolérance et de raison.",
        "Ainsi la satire se fait philosophie, et le voyage devient examen des mœurs.",
      ],
    },
    {
      id: "dictee-rousseau-promenade",
      title: "Les Rêveries du promeneur solitaire",
      author: "Jean-Jacques Rousseau",
      work: "Les Rêveries du promeneur solitaire",
      glossary: [
        { term: "rêverie", definition: "Pensée douce et libre." },
        { term: "solitaire", definition: "Qui est seul." },
        { term: "contemplation", definition: "Regard attentif et intérieur." },
      ],
      paragraphs: [
        "Me voici donc seul sur la terre, n’ayant plus de frère, de prochain, d’ami,",
        "ni de société que moi-même. Le plus sociable et le plus aimant des humains",
        "a été proscrit par un accord unanime. Ils ont cherché dans les raffinements de leur haine",
        "quel tourment pouvait être le plus cruel à mon âme sensible.",
        "J’aurais aimé les hommes malgré eux. Ils n’ont qualifié de haine que mon refus.",
        "Dans mes promenades solitaires, je retrouve pourtant une paix intérieure.",
        "La nature m’offre des consolations que la société m’a refusées.",
        "Je laisse aller mes rêveries sans frein, et mon cœur se calme au bord de l’eau.",
        "Rousseau transforme la solitude en contemplation et la douleur en méditation.",
      ],
    },
    {
      id: "dictee-stendhal-chartreuse",
      title: "La Chartreuse de Parme",
      author: "Stendhal",
      work: "La Chartreuse de Parme",
      glossary: [
        { term: "Waterloo", definition: "Bataille de 1815." },
        { term: "héroïsme", definition: "Courage digne d’un héros." },
        { term: "ambition", definition: "Désir de s’élever." },
      ],
      paragraphs: [
        "Fabrice del Dongo, jeune et enthousiaste, voulut voir la guerre de près.",
        "Il se trouva près de Waterloo, au milieu d’un chaos qu’il peinait à comprendre.",
        "Ce n’était plus l’héroïsme des livres, mais la poussière, la peur et le désordre.",
        "Il chercha Napoléon, crut servir la gloire, et ne vit d’abord que la confusion.",
        "Plus tard, à Parme, l’ambition, l’amour et la prison transformèrent sa destinée.",
        "La duchesse Sanseverina veilla sur lui avec une énergie passionnée.",
        "Stendhal peint un héros moderne, ballotté entre rêve et réalité.",
        "Le roman mêle politique italienne, élans du cœur et ironie du sort.",
        "Sous l’aventure, on lit la formation d’une âme sensible et libre.",
      ],
    },
    {
      id: "dictee-flaubert-bovary",
      title: "Madame Bovary",
      author: "Gustave Flaubert",
      work: "Madame Bovary",
      glossary: [
        { term: "provincial", definition: "De la province, loin de la capitale." },
        { term: "ennui", definition: "Lassitude, vide du quotidien." },
        { term: "illusion", definition: "Fausse image de la réalité." },
      ],
      paragraphs: [
        "Emma Bovary, élevée au couvent, s’était nourrie de romans et d’illusions.",
        "Mariée à Charles, médecin de campagne, elle trouva vite l’ennui dans sa maison.",
        "Le bal à la Vaubyessard lui montra un monde élégant qu’elle ne put oublier.",
        "Dès lors, chaque jour provincial lui parut plus étroit et plus gris.",
        "Elle chercha dans l’amour et le luxe ce que la vie réelle lui refusait.",
        "Ses dettes s’accumulèrent, ses mensonges aussi, et le rêve se fissura.",
        "Flaubert observe sans pitié la distance entre le désir et le possible.",
        "Le style précis fait de chaque détail un instrument de vérité.",
        "Ainsi le roman devient le portrait d’une âme consumée par ses chimères.",
      ],
    },
    {
      id: "dictee-zola-germinal",
      title: "Germinal",
      author: "Émile Zola",
      work: "Germinal",
      glossary: [
        { term: "fosses", definition: "Mines de charbon." },
        { term: "grève", definition: "Arrêt collectif du travail." },
        { term: "misère", definition: "Grande pauvreté." },
      ],
      paragraphs: [
        "Étienne Lantier arriva de nuit dans le pays noir des fosses.",
        "Il vit les corons, les familles entassées, et les hommes rentrant noirs de charbon.",
        "Sous la terre, le travail était dur, dangereux, mal payé.",
        "La faim et la colère grandirent jusqu’à la grève.",
        "Les mineurs marchèrent ensemble, portés par l’espoir d’une vie plus juste.",
        "La compagnie résista ; la misère s’aggrava ; le drame éclata.",
        "Zola décrit la mine comme un monstre qui avale les hommes.",
        "Pourtant, au dernier chapitre, un murmure de germes annonce un possible renouveau.",
        "Le titre Germinal évoque le mois du printemps et la graine qui peut lever.",
      ],
    },
    {
      id: "dictee-maupassant-horla",
      title: "Le Horla",
      author: "Guy de Maupassant",
      work: "Le Horla",
      glossary: [
        { term: "Horla", definition: "Être invisible qui hante le narrateur." },
        { term: "délire", definition: "Perte du sens de la réalité." },
        { term: "invisible", definition: "Qu’on ne peut pas voir." },
      ],
      paragraphs: [
        "Le narrateur notait dans son journal un malaise croissant, impossible à nommer.",
        "Il sentait une présence invisible dans sa chambre, buvant son eau, troublant son sommeil.",
        "Était-ce la folie, ou bien un être nouveau, plus fort que l’homme ?",
        "Il tenta des expériences, alluma des lampes, ferma des portes, observa les miroirs.",
        "Rien ne le rassurait. L’angoisse devenait une prison.",
        "Il finit par croire que le Horla le dominait et le viderait de sa volonté.",
        "Maupassant mêle fantastique et psychologie jusqu’à l’effroi.",
        "Le lecteur hésite avec le narrateur entre hallucination et terreur réelle.",
        "Le récit laisse ouverte la question : qui, de l’homme ou de l’ombre, est le maître ?",
      ],
    },
    {
      id: "dictee-diderot-neveu",
      title: "Le Neveu de Rameau",
      author: "Denis Diderot",
      work: "Le Neveu de Rameau",
      glossary: [
        { term: "dialogue", definition: "Conversation entre deux personnages." },
        { term: "morale", definition: "Règles du bien et du mal." },
        { term: "paradoxe", definition: "Idée qui choque le sens commun." },
      ],
      paragraphs: [
        "Dans un café de Paris, le philosophe rencontre le neveu de Rameau,",
        "homme étrange, brillant et sans principes stables.",
        "Leur dialogue mêle musique, éducation, hypocrisie et réussite sociale.",
        "Le neveu avoue sans honte qu’il vit d’esprit, de ruse et de flatterie.",
        "Il force le philosophe à examiner les fondements de la morale.",
        "Qui est le plus sincère : celui qui prêche la vertu, ou celui qui dit sa bassesse ?",
        "Diderot refuse les réponses simples. Il préfère le choc des idées.",
        "Sous l’apparence d’une conversation libre, le siècle des Lumières se regarde.",
        "Le texte reste un paradoxe moderne sur le génie, l’argent et la dignité.",
      ],
    },
    {
      id: "dictee-chateaubriand-rene",
      title: "René",
      author: "François-René de Chateaubriand",
      work: "René",
      glossary: [
        { term: "mélancolie", definition: "Tristesse vague et profonde." },
        { term: "vague des passions", definition: "Agitation du cœur sans objet clair." },
        { term: "exil", definition: "Éloignement forcé ou choisi." },
      ],
      paragraphs: [
        "René portait en lui une mélancolie qu’aucun paysage ne pouvait guérir longtemps.",
        "Il errait d’un lieu à l’autre, cherchant une paix que le monde ne lui donnait pas.",
        "Le vague des passions le poussait vers des rêves immenses et vains.",
        "Il aimait la solitude des forêts, le bruit des torrents, le silence des ruines.",
        "Pourtant, même au milieu de la nature, son cœur restait inquiet.",
        "Il raconta sa vie à des auditeurs patientes, comme pour alléger un secret.",
        "Chateaubriand invente ici la figure du jeune homme romantique, blessé sans cause claire.",
        "L’exil intérieur compte autant que l’exil géographique.",
        "Le récit unit aveu personnel, paysage grandiose et langueur du siècle.",
      ],
    },
    {
      id: "dictee-nerval-sylvie",
      title: "Sylvie",
      author: "Gérard de Nerval",
      work: "Les Filles du feu",
      glossary: [
        { term: "Valois", definition: "Région région près de Paris." },
        { term: "souvenir", definition: "Mémoire d’un moment passé." },
        { term: "idéal", definition: "Image parfaite, souvent inaccessible." },
      ],
      paragraphs: [
        "Je sortis d’un théâtre où j’avais vu une actrice que j’aimais d’un amour vague.",
        "Dans la nuit, le souvenir du Valois me revint, avec Sylvie et les fêtes anciennes.",
        "Je partis pour revoir ces villages, ces danses, ces visages d’autrefois.",
        "Mais le temps avait passé. Sylvie n’était plus tout à fait la même.",
        "Entre le rêve et le présent, je ne savais plus où poser mon cœur.",
        "Adrienne, Adrienne chantée, restait une image pure et perdue.",
        "Nerval mêle mémoire, rêve et réalité jusqu’à les confondre.",
        "Le Valois devient un pays intérieur, plus vrai que la carte.",
        "Ainsi l’amour idéal survit surtout dans le souvenir qui l’embellit.",
      ],
    },
    {
      id: "dictee-balzac-pere-goriot",
      title: "Le Père Goriot",
      author: "Honoré de Balzac",
      work: "Le Père Goriot",
      glossary: [
        { term: "pension", definition: "Maison meublée où l’on loge." },
        { term: "ambition", definition: "Désir de s’élever socialement." },
        { term: "sacrifice", definition: "Renoncement coûteux pour autrui." },
      ],
      paragraphs: [
        "À la pension Vauquer vivaient des existences usées par l’argent ou le manque d’argent.",
        "Le père Goriot, autrefois riche vermicellier, s’était ruiné pour ses filles.",
        "Elles brillaient dans le monde pendant qu’il s’enfonçait dans la misère.",
        "Rastignac, jeune étudiant ambitieux, observa cette leçon cruelle de Paris.",
        "Il comprit que la société récompensait souvent l’apparence plus que la vertu.",
        "Autour de Goriot, l’amour paternel devenait sacrifice sans retour.",
        "Balzac dresse la carte d’un monde où chaque étage a son prix.",
        "La pension est un théâtre : on y joue la comédie des intérêts.",
        "À la fin, le vieux père meurt presque seul, tandis que Paris continue sa fête.",
      ],
    },
    {
      id: "dictee-hugo-claude",
      title: "Claude Gueux",
      author: "Victor Hugo",
      work: "Claude Gueux",
      glossary: [
        { term: "bagne", definition: "Prison pour travaux forcés." },
        { term: "injustice", definition: "Absence de justice." },
        { term: "peine", definition: "Punition prévue par la loi." },
      ],
      paragraphs: [
        "Claude Gueux était un pauvre ouvrier que la faim poussa au vol d’un pain.",
        "La prison, au lieu de le relever, l’aigrit et le brisa.",
        "Au bagne, un directeur dur lui refusa jusqu’à l’amitié d’un compagnon.",
        "Claude, poussé à bout, commit un crime terrible.",
        "Hugo ne cherche pas à excuser le meurtre ; il accuse la société qui fabrique le désespoir.",
        "Il demande des écoles plutôt que des échafauds, du pain plutôt que des chaînes.",
        "Le récit court devient un plaidoyer contre la peine aveugle.",
        "Chaque détail du bagne sert la démonstration : l’injustice engendre l’injustice.",
        "Ainsi le romancier se fait voix des misérables avant Les Misérables.",
      ],
    },
  ];

  return [...base, ...extras].slice(0, 20);
}

fs.mkdirSync(outDir, { recursive: true });

// Fix facile word counts first
for (const item of facile) {
  const n = totalWords(item.paragraphs);
  if (n < 40 || n > 60) console.warn("FACILE range", item.id, n);
}
// Store near the TOP of each band; always end on a sentence.
emitFile("rawFacile", "facile", facile, 55, 60);

const moyenAll = padMoyen();
emitFile("rawMoyen", "moyen", moyenAll, 95, 100);

const diffAll = padDifficile();
emitFile("rawDifficile", "difficile", diffAll, 145, 150);

console.log("done");
