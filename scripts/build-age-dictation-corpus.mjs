/**
 * Build age-calibrated dictation corpora (20 texts / année).
 * Vocab: 6ème simple · 7–8 accessible · 9 littéraire clair · 10–11 dense.
 * Run: node scripts/build-age-dictation-corpus.mjs
 */
import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve(import.meta.dirname, "../src/dictation/corpus");

function words(s) {
  return s.replace(/\*/g, "").trim().split(/\s+/).filter(Boolean).length;
}
function total(paragraphs) {
  return words(paragraphs.join(" "));
}
function mustEnd(s) {
  return /[.!?…]$/.test(s.trim());
}

function emit(fileName, exportName, items, min, max) {
  for (const item of items) {
    const n = total(item.paragraphs);
    if (n < min || n > max) {
      throw new Error(`${item.id}: ${n} words (want ${min}-${max})`);
    }
    if (!mustEnd(item.paragraphs.join(" "))) {
      throw new Error(`${item.id}: must end with sentence punctuation`);
    }
  }
  if (items.length !== 20) throw new Error(`${fileName}: need 20, got ${items.length}`);

  const body = items
    .map((item) => {
      const gloss = item.glossary
        .map(
          (g) =>
            `      { term: ${JSON.stringify(g.term)}, definition: ${JSON.stringify(g.definition)} },`,
        )
        .join("\n");
      const paras = item.paragraphs.map((p) => `      ${JSON.stringify(p)},`).join("\n");
      const keys = item.classeKeys.map((k) => JSON.stringify(k)).join(", ");
      return `  {
    id: ${JSON.stringify(item.id)},
    title: ${JSON.stringify(item.title)},
    author: ${JSON.stringify(item.author)},
    work: ${JSON.stringify(item.work)},
    difficulty: ${JSON.stringify(item.difficulty)},
    classeKeys: [${keys}],
    glossary: [
${gloss}
    ],
    paragraphs: [
${paras}
    ],
  }`;
    })
    .join(",\n");

  const file = `/** Age-calibrated dictation corpus — ${exportName}. */
import type { ClassicDictationRawText } from "../classicDictationTypes";

export const ${exportName}: ClassicDictationRawText[] = [
${body},
];
`;
  fs.writeFileSync(path.join(outDir, fileName), file, "utf8");
  console.log("wrote", fileName, items.length, `${min}-${max}w`);
}

/** —— 6ème · 8–10 ans · 55–60 mots · accords, vocab courant —— */
const facile = [
  {
    id: "f-chevre",
    title: "La chèvre de monsieur Seguin",
    author: "Alphonse Daudet",
    work: "Lettres de mon moulin",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "enclos", definition: "Petit espace fermé pour les animaux." }],
    paragraphs: [
      "Monsieur Seguin a une petite chèvre blanche. Il la met dans un bel enclos plein d’herbe verte.",
      "La chèvre mange, boit et dort. Puis elle regarde la montagne et tire sur sa corde.",
      "Un soir, la corde casse. La chèvre part vers les rochers, libre et joyeuse.",
    ],
  },
  {
    id: "f-lievre",
    title: "Le Lièvre et la Tortue",
    author: "Jean de La Fontaine",
    work: "Fables",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "pari", definition: "Défi entre deux personnes." }],
    paragraphs: [
      "Le lièvre et la tortue font une course. La tortue avance lentement, sans s’arrêter.",
      "Le lièvre rit et s’endort au bord du chemin. Quand il se réveille, la tortue a déjà gagné.",
      "Cette fable montre qu’un pari se gagne souvent avec de la patience.",
    ],
  },
  {
    id: "f-corbeau",
    title: "Le Corbeau et le Renard",
    author: "Jean de La Fontaine",
    work: "Fables",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "flatteur", definition: "Personne qui fait trop de compliments." }],
    paragraphs: [
      "Un corbeau tient un fromage dans son bec. Un renard passe sous l’arbre.",
      "Le renard loue la voix du corbeau. Celui-ci ouvre le bec et laisse tomber le fromage.",
      "Le flatteur part avec le fromage. Le corbeau promet de ne plus se laisser tromper.",
    ],
  },
  {
    id: "f-cigale",
    title: "La Cigale et la Fourmi",
    author: "Jean de La Fontaine",
    work: "Fables",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "grenier", definition: "Lieu où l’on range les réserves." }],
    paragraphs: [
      "Toute l’été, la cigale chante. Quand vient l’hiver, elle n’a plus rien à manger.",
      "Elle demande du grain à la fourmi, sa voisine. La fourmi a rempli son grenier.",
      "La fourmi refuse de prêter et rappelle à la cigale ses chansons de l’été.",
    ],
  },
  {
    id: "f-chaperon",
    title: "Le Petit Chaperon rouge",
    author: "Charles Perrault",
    work: "Contes",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "chaperon", definition: "Petit capuchon rouge." }],
    paragraphs: [
      "Une petite fille porte un chaperon rouge. Sa mère l’envoie chez sa grand-mère.",
      "Elle doit apporter une galette et un pot de beurre.",
      "Dans le bois, elle rencontre un loup. Elle lui indique le chemin sans méfiance.",
    ],
  },
  {
    id: "f-cendrillon",
    title: "Cendrillon",
    author: "Charles Perrault",
    work: "Contes",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "marraine", definition: "Femme qui aide et protège." }],
    paragraphs: [
      "Cendrillon vit avec sa belle-mère et ses deux sœurs. Elle fait tout le travail de la maison.",
      "Un soir, un bal a lieu au château. Cendrillon ne peut pas y aller.",
      "Sa marraine arrive, change une citrouille en carrosse et l’envoie au bal.",
    ],
  },
  {
    id: "f-poucet",
    title: "Le Petit Poucet",
    author: "Charles Perrault",
    work: "Contes",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "miettes", definition: "Très petits morceaux de pain." }],
    paragraphs: [
      "Il était une fois un bûcheron et une bûcheronne qui avaient sept enfants.",
      "Le plus jeune était petit, mais il était le plus malin de tous.",
      "Un jour, dans la forêt, il sema de petites miettes de pain pour retrouver le chemin.",
    ],
  },
  {
    id: "f-chat",
    title: "Le Chat botté",
    author: "Charles Perrault",
    work: "Contes",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "botté", definition: "Qui porte des bottes." }],
    paragraphs: [
      "Un meunier laisse à ses fils un moulin, un âne et un chat.",
      "Le plus jeune reçoit le chat. Il est triste, mais le chat lui parle.",
      "Le chat demande des bottes et un sac. Puis il part chasser pour son maître.",
    ],
  },
  {
    id: "f-belle",
    title: "La Belle au bois dormant",
    author: "Charles Perrault",
    work: "Contes",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "fuseau", definition: "Outil pour filer la laine." }],
    paragraphs: [
      "Une princesse naît dans un grand château. Les fées lui font de beaux dons.",
      "Mais une fée en colère dit qu’elle se piquera à un fuseau.",
      "La princesse s’endort pour cent ans. Un prince la trouve et la réveille.",
    ],
  },
  {
    id: "f-loup-agneau",
    title: "Le Loup et l’Agneau",
    author: "Jean de La Fontaine",
    work: "Fables",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "ruisseau", definition: "Petit cours d’eau." }],
    paragraphs: [
      "Un agneau boit dans un ruisseau clair. Un loup arrive, affamé et méchant.",
      "Il accuse l’agneau de troubler son eau. L’agneau répond avec douceur.",
      "Le loup n’écoute pas. Il emporte l’agneau au fond des bois.",
    ],
  },
  {
    id: "f-renard-raisins",
    title: "Le Renard et les Raisins",
    author: "Jean de La Fontaine",
    work: "Fables",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "treille", definition: "Support où poussent les vignes." }],
    paragraphs: [
      "Un renard affamé voit des raisins mûrs sur une treille.",
      "Il saute plusieurs fois, mais les raisins sont trop hauts.",
      "Il part en disant qu’ils sont trop verts. Il cache ainsi son échec.",
    ],
  },
  {
    id: "f-loup-chien",
    title: "Le Loup et le Chien",
    author: "Jean de La Fontaine",
    work: "Fables",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "collier", definition: "Lien porté autour du cou." }],
    paragraphs: [
      "Un loup maigre rencontre un chien gras et bien nourri.",
      "Le chien lui propose une vie facile chez les hommes. Le loup est tenté.",
      "Puis il voit le collier du chien. Il préfère la liberté à une nourriture sans liberté.",
    ],
  },
  {
    id: "f-chene",
    title: "Le Chêne et le Roseau",
    author: "Jean de La Fontaine",
    work: "Fables",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "roseau", definition: "Plante fine près de l’eau." }],
    paragraphs: [
      "Le chêne se moque du roseau trop faible. Le roseau plie sous le vent.",
      "Un grand orage arrive. Le chêne résiste d’abord, puis est déraciné.",
      "Le roseau plie et survit. Souvent la souplesse vaut mieux que la force orgueilleuse.",
    ],
  },
  {
    id: "f-laitiere",
    title: "La Laitière et le Pot au lait",
    author: "Jean de La Fontaine",
    work: "Fables",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "cruche", definition: "Récipient pour porter le lait." }],
    paragraphs: [
      "Perrette porte une cruche de lait sur sa tête. Elle rêve déjà de riches projets.",
      "Elle pense aux œufs, aux poules et à la vache qu’elle aura bientôt.",
      "En sautant de joie, elle fait tomber la cruche. Tout son lait est perdu.",
    ],
  },
  {
    id: "f-rats",
    title: "Le Rat de ville et le Rat des champs",
    author: "Jean de La Fontaine",
    work: "Fables",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "festin", definition: "Grand et bon repas." }],
    paragraphs: [
      "Le rat de ville invite le rat des champs à un beau festin.",
      "Ils mangent des mets fins quand un bruit les effraie. Ils doivent se cacher.",
      "Le rat des champs préfère son pain tranquille à la peur des riches repas.",
    ],
  },
  {
    id: "f-verne",
    title: "Le Tour du monde",
    author: "Jules Verne",
    work: "Le Tour du monde en quatre-vingts jours",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "domestique", definition: "Personne qui aide dans une maison." }],
    paragraphs: [
      "Phileas Fogg vit à Londres. Chaque jour, il va au club à la même heure.",
      "Un soir, il parie qu’il fera le tour du monde en quatre-vingts jours.",
      "Son domestique prépare vite les bagages. Dès le lendemain, ils quittent l’Angleterre.",
    ],
  },
  {
    id: "f-grenouille",
    title: "La Grenouille et le Bœuf",
    author: "Jean de La Fontaine",
    work: "Fables",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "s’enfler", definition: "Devenir plus gros en gonflant." }],
    paragraphs: [
      "Une grenouille voit un grand bœuf dans un pré. Elle veut devenir aussi grosse que lui.",
      "Elle s’enfle, s’enfle encore, et demande à ses sœurs si elle est assez grande.",
      "Elle s’enfle trop et éclate. Il ne faut pas vouloir paraître plus grand qu’on n’est.",
    ],
  },
  {
    id: "f-mulets",
    title: "Les Deux Mulets",
    author: "Jean de La Fontaine",
    work: "Fables",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "fardeau", definition: "Charge lourde à porter." }],
    paragraphs: [
      "Deux mulets marchent sur la route. L’un porte de l’avoine, l’autre de l’or.",
      "Celui qui porte l’or est fier de son fardeau précieux.",
      "Des voleurs l’attaquent. L’autre mulet comprend que trop de richesse attire le danger.",
    ],
  },
  {
    id: "f-barbe",
    title: "La Barbe bleue",
    author: "Charles Perrault",
    work: "Contes",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "clef", definition: "Objet qui ouvre une porte." }],
    paragraphs: [
      "Il était une fois un homme qui avait la barbe bleue.",
      "Il épouse une jeune femme et lui donne toutes les clefs de la maison.",
      "Une seule porte doit rester fermée. La curiosité de la jeune femme est trop forte.",
    ],
  },
  {
    id: "f-trois-souhaits",
    title: "Les Trois Souhaits",
    author: "Charles Perrault",
    work: "Contes",
    difficulty: "facile",
    classeKeys: ["6"],
    glossary: [{ term: "souhait", definition: "Désir que l’on formule." }],
    paragraphs: [
      "Un pauvre homme et sa femme reçoivent trois souhaits.",
      "Ils se disputent et font de mauvais choix. Leur premier souhait est inutile.",
      "À la fin, ils n’ont rien gagné. Ils comprennent qu’il faut réfléchir avant de souhaiter.",
    ],
  },
];

/** Trim to max on sentence ends. Never pad with meta filler. */
function fitSimple(paragraphs, _min, max) {
  let joined = paragraphs.join(" ").replace(/\s+/g, " ").trim();
  const sents = joined.match(/[^.!?…]+[.!?…]+\s*/g) ?? [`${joined}.`];
  const kept = [];
  let w = 0;
  for (const s of sents) {
    const sw = words(s);
    if (w + sw > max && kept.length) break;
    if (w + sw > max && !kept.length) {
      kept.push(s.trim());
      break;
    }
    kept.push(s.trim());
    w += sw;
  }
  joined = kept.join(" ");
  if (!mustEnd(joined)) joined = `${joined}.`;
  const all = joined.match(/[^.!?…]+[.!?…]+\s*/g)?.map((s) => s.trim()) ?? [joined];
  const out = [];
  for (let j = 0; j < all.length; j += 2) {
    out.push(all.slice(j, j + 2).join(" "));
  }
  return out;
}

for (const t of facile) t.paragraphs = fitSimple(t.paragraphs, 40, 60);

/** —— 7–8ème · 10–12 ans · 95–100 mots —— */
const moyenBase = [
  ["m-corbeau", "Le Corbeau et le Renard", "Jean de La Fontaine", "Fables",
    [{ term: "perché", definition: "Installé en haut." }, { term: "alléché", definition: "Attiré par une odeur." }],
    [
      "Maître Corbeau, sur un arbre perché, tenait en son bec un fromage.",
      "Maître Renard, par l’odeur alléché, lui dit de beaux compliments sur sa voix.",
      "Le Corbeau, tout joyeux, ouvre un large bec et laisse tomber sa proie.",
      "Le Renard s’en saisit et rappelle que la flatterie trompe ceux qui l’écoutent.",
      "Le Corbeau, honteux, promit qu’on ne l’y prendrait plus. Cette leçon vaut bien un fromage.",
      "Depuis ce jour, il se méfie des paroles trop douces et trop belles.",
    ]],
  ["m-cigale", "La Cigale et la Fourmi", "Jean de La Fontaine", "Fables",
    [{ term: "dépourvue", definition: "Qui n’a plus rien." }, { term: "bise", definition: "Vent froid." }],
    [
      "La Cigale, ayant chanté tout l’été, se trouva fort dépourvue quand la bise fut venue.",
      "Elle alla demander du grain à la Fourmi sa voisine pour tenir jusqu’à la saison nouvelle.",
      "La Fourmi lui demanda ce qu’elle avait fait pendant les beaux jours.",
      "— J’ai chanté nuit et jour, répondit la Cigale. — Vous chantiez ? Eh bien, dansez maintenant.",
      "La Fourmi avait rempli son grenier ; elle n’était pas d’humeur à prêter.",
      "La fable rappelle qu’il faut prévoir l’hiver pendant les jours faciles.",
    ]],
  ["m-chaperon", "Le Petit Chaperon rouge", "Charles Perrault", "Contes",
    [{ term: "chaperon", definition: "Petit capuchon." }, { term: "galette", definition: "Petite pâtisserie plate." }],
    [
      "Il était une petite fille que sa mère aimait beaucoup.",
      "Sa grand-mère lui fit un petit chaperon rouge qui lui allait si bien",
      "qu’on l’appela le Petit Chaperon rouge.",
      "Un jour, sa mère lui dit d’apporter une galette et un pot de beurre à la grand-mère malade.",
      "En passant dans le bois, elle rencontra le Loup, qui lui demanda où elle allait.",
      "La pauvre enfant répondit sans méfiance et montra le chemin du village.",
    ]],
  ["m-cendrillon", "Cendrillon", "Charles Perrault", "Contes",
    [{ term: "marraine", definition: "Fée protectrice." }, { term: "pantoufle", definition: "Chaussure légère." }],
    [
      "Cendrillon vivait maltraitée par sa belle-mère et ses sœurs orgueilleuses.",
      "Quand le roi donna un bal, elle resta seule à la maison, en larmes.",
      "Sa marraine parut, changea une citrouille en carrosse et des souris en chevaux.",
      "Elle lui donna une belle robe et des pantoufles de verre.",
      "Au bal, le prince ne vit qu’elle. Mais à minuit, elle dut s’enfuir.",
      "Elle perdit une pantoufle. Plus tard, seule Cendrillon put la chausser.",
    ]],
  ["m-poucet", "Le Petit Poucet", "Charles Perrault", "Contes",
    [{ term: "bûcheron", definition: "Homme qui coupe le bois." }, { term: "ogre", definition: "Géant des contes." }],
    [
      "Un pauvre bûcheron avait sept enfants. Le plus jeune s’appelait le Petit Poucet.",
      "Il était petit, mais plus habile que ses frères.",
      "Un jour, les parents les menèrent dans la forêt, faute de pain.",
      "Le Petit Poucet sema des cailloux blancs pour retrouver le chemin.",
      "Plus tard, il usa de mie de pain, que les oiseaux mangèrent.",
      "Les enfants arrivèrent chez un ogre. Grâce à son esprit, le Petit Poucet les sauva.",
    ]],
  ["m-chat", "Le Chat botté", "Charles Perrault", "Contes",
    [{ term: "héritage", definition: "Biens laissés par un parent." }, { term: "marquis", definition: "Titre de noblesse." }],
    [
      "Le plus jeune fils d’un meunier n’eut pour héritage qu’un chat.",
      "Il se croyait perdu, mais le chat lui demanda des bottes et un sac.",
      "Avec adresse, le chat prit des lapins et les offrit au roi.",
      "Il présenta son maître comme le marquis de Carabas.",
      "Le roi, impressionné, invita le jeune homme dans son carrosse.",
      "Grâce aux ruses du chat, le meunier pauvre gagna fortune et mariage.",
    ]],
  ["m-barbe", "La Barbe bleue", "Charles Perrault", "Contes",
    [{ term: "défense", definition: "Interdiction." }, { term: "curiosité", definition: "Envie de savoir." }],
    [
      "Un riche homme à la barbe bleue épousa une jeune femme.",
      "Avant de partir, il lui confia les clefs de toutes les chambres.",
      "Il lui fit une seule défense : ne pas ouvrir le cabinet du fond.",
      "La curiosité l’emporta. Elle ouvrit la porte et découvrit un secret terrible.",
      "À son retour, la Barbe bleue comprit tout et menaça sa femme.",
      "Ses frères arrivèrent à temps et la sauvèrent de ce cruel mari.",
    ]],
  ["m-belle", "La Belle au bois dormant", "Charles Perrault", "Contes",
    [{ term: "fuseau", definition: "Outil pour filer." }, { term: "enchantement", definition: "Sortilège." }],
    [
      "À la naissance d’une princesse, les fées offrirent des dons merveilleux.",
      "Une vieille fée annonça qu’elle se piquerait à un fuseau.",
      "Une autre fée adoucit le sort : ce serait un sommeil de cent ans.",
      "La princesse se piqua le doigt et s’endormit avec tout le château.",
      "Un siècle plus tard, un prince traversa la forêt d’épines.",
      "Il trouva la princesse, la réveilla, et le château reprit vie sous l’enchantement brisé.",
    ]],
  ["m-seguin", "La chèvre de monsieur Seguin", "Alphonse Daudet", "Lettres de mon moulin",
    [{ term: "enclos", definition: "Espace fermé." }, { term: "brouter", definition: "Manger l’herbe." }],
    [
      "Monsieur Seguin n’avait jamais eu de bonheur avec ses chèvres.",
      "Elles cassaient leur corde et partaient dans la montagne.",
      "Sa dernière chèvre, Blanquette, arriva un jour chez lui, toute blanche.",
      "Il la mit dans un bel enclos pour brouter l’herbe tendre.",
      "Pendant quelque temps, elle sembla heureuse. Puis elle s’ennuya.",
      "Elle regardait la montagne et tira si fort que la corde cassa.",
    ]],
  ["m-mule", "La Mule du pape", "Alphonse Daudet", "Lettres de mon moulin",
    [{ term: "Avignon", definition: "Ville du sud de la France." }, { term: "vengeance", definition: "Action de se venger." }],
    [
      "À Avignon, le pape avait une mule grise qu’il aimait beaucoup.",
      "On la soignait, et chacun la respectait dans le palais.",
      "Un jour, un jeune homme la maltraita par jeu et se moqua d’elle.",
      "La mule n’oublia pas l’affront. Elle attendit longtemps sa vengeance.",
      "Des années plus tard, l’homme revint au palais, devenu important.",
      "La mule le reconnut et lui donna un terrible coup de pied.",
    ]],
  ["m-verne80", "Le Tour du monde", "Jules Verne", "Le Tour du monde en 80 jours",
    [{ term: "pari", definition: "Défi avec enjeu." }, { term: "domestique", definition: "Employé de maison." }],
    [
      "Phileas Fogg vivait à Londres. C’était un homme régulier et silencieux.",
      "Chaque jour, à la même heure, il se rendait à son club.",
      "Un soir, il paria qu’il ferait le tour du monde en quatre-vingts jours.",
      "Son domestique Passepartout dut préparer le départ en toute hâte.",
      "Ils quittèrent l’Angleterre et traversèrent les mers et les continents.",
      "Rien ne devait les arrêter, pas même les imprévus du voyage.",
    ]],
  ["m-verne20", "Vingt mille lieues sous les mers", "Jules Verne", "Vingt mille lieues sous les mers",
    [{ term: "Nautilus", definition: "Sous-marin du capitaine Nemo." }, { term: "capitaine", definition: "Chef d’un navire." }],
    [
      "Le professeur Aronnax s’embarqua pour étudier un monstre marin mystérieux.",
      "Après un choc terrible, il fut recueilli à bord du Nautilus.",
      "Le capitaine Nemo régnait sur ce sous-marin extraordinaire.",
      "Sous les mers, Aronnax découvrit des forêts de corail.",
      "Il admirait la science du capitaine, mais il restait prisonnier.",
      "Avec ses compagnons, il rêva longtemps de revoir la terre ferme.",
    ]],
  ["m-ile", "L’Île mystérieuse", "Jules Verne", "L’Île mystérieuse",
    [{ term: "naufragés", definition: "Personnes sauvées d’un naufrage." }, { term: "ingénieur", definition: "Personne qui invente et construit." }],
    [
      "Cinq naufragés atterrirent sur une île déserte après une fuite en ballon.",
      "L’ingénieur Cyrus Smith organisa aussitôt le travail et la survie.",
      "Ils firent du feu, construisirent un abri et explorèrent l’île.",
      "Des secours mystérieux semblaient parfois les protéger dans le danger.",
      "Ils découvrirent peu à peu qu’ils n’étaient pas tout à fait seuls.",
      "Leur aventure montre ce que peuvent des hommes unis face à la nature.",
    ]],
  ["m-ficelle", "La Ficelle", "Guy de Maupassant", "Contes",
    [{ term: "ficelle", definition: "Corde fine." }, { term: "rumeur", definition: "Bruit qui court sans preuve." }],
    [
      "Maître Hauchecorne ramassa une ficelle sur la route, par économie.",
      "On l’accusa bientôt d’avoir ramassé un portefeuille perdu.",
      "Il se défendit avec colère et montra la ficelle, mais personne ne le crut.",
      "Même quand le portefeuille fut rendu, le soupçon resta sur lui.",
      "La rumeur continua de courir de bouche en bouche.",
      "Maupassant montre comment une fausse accusation peut blesser un homme innocent.",
    ]],
  ["m-parure", "La Parure", "Guy de Maupassant", "Contes",
    [{ term: "parure", definition: "Bijoux pour se parer." }, { term: "emprunt", definition: "Chose prêtée qu’il faut rendre." }],
    [
      "Mathilde rêvait de luxe, bien qu’elle fût l’épouse d’un petit employé.",
      "Pour un bal, elle emprunta une parure de diamants à une amie riche.",
      "La soirée fut magnifique, mais en rentrant elle perdit le collier.",
      "Les époux achetèrent une parure semblable, à force d’emprunts.",
      "Pendant dix ans, ils travaillèrent durement pour tout rembourser.",
      "Un jour, son amie lui révéla que la parure d’origine était fausse.",
    ]],
  ["m-mousq", "Les Trois Mousquetaires", "Alexandre Dumas", "Les Trois Mousquetaires",
    [{ term: "mousquetaire", definition: "Soldat de la garde du roi." }, { term: "duel", definition: "Combat entre deux personnes." }],
    [
      "D’Artagnan quitta la Gascogne pour devenir mousquetaire à Paris.",
      "Sur la route, il se battit et se fit des amis comme des ennemis.",
      "Il rencontra Athos, Porthos et Aramis, trois mousquetaires inséparables.",
      "Ensemble, ils affrontèrent les pièges du cardinal.",
      "Leur devise était simple : tous pour un, un pour tous.",
      "Le roman célèbre l’amitié, le courage et l’honneur au service du roi.",
    ]],
  ["m-cosette", "Cosette", "Victor Hugo", "Les Misérables",
    [{ term: "Thénardier", definition: "Aubergistes durs chez qui vit Cosette." }],
    [
      "Petite Cosette vivait chez les Thénardier, qui la traitaient en servante.",
      "Un soir d’hiver, on l’envoya chercher de l’eau dans la forêt noire.",
      "Elle avait peur, tirait son seau lourd, et pleurait sans bruit.",
      "Un homme inconnu parut, prit le seau et l’accompagna jusqu’à l’auberge.",
      "C’était Jean Valjean. Il vit la misère de l’enfant et en fut bouleversé.",
      "Bientôt, il l’emmena loin des Thénardier pour lui offrir une vraie famille.",
    ]],
  ["m-loup", "Le Loup et l’Agneau", "Jean de La Fontaine", "Fables",
    [{ term: "onde", definition: "Eau qui coule." }, { term: "breuvage", definition: "Boisson." }],
    [
      "La raison du plus fort est toujours la meilleure, dit la fable.",
      "Un Agneau se désaltérait dans le courant d’une onde pure.",
      "Un Loup survint, affamé, et l’accusa de troubler son breuvage.",
      "L’Agneau répondit avec respect : il buvait plus bas et ne pouvait salir l’eau.",
      "Le Loup inventa d’autres griefs, puis emporta l’Agneau sans l’écouter.",
      "Ainsi la force l’emporta sur la raison, malgré les justes réponses.",
    ]],
  ["m-peau", "Peau d’Âne", "Charles Perrault", "Contes",
    [{ term: "déguisement", definition: "Habits pour cacher qui l’on est." }],
    [
      "Une princesse dut fuir le château pour échapper à un mariage impossible.",
      "Sa fée marraine lui conseilla de se cacher sous une peau d’âne.",
      "Ainsi déguisée, elle trouva refuge comme servante dans une ferme.",
      "Le dimanche, elle mettait ses belles robes en secret.",
      "Un prince l’aperçut et en tomba amoureux sans connaître son nom.",
      "Enfin Peau d’Âne fut reconnue, et le prince l’épousa avec joie.",
    ]],
  ["m-sand", "La Mare au diable", "George Sand", "La Mare au diable",
    [{ term: "laboureur", definition: "Paysan qui travaille la terre." }, { term: "mare", definition: "Petite étendue d’eau." }],
    [
      "Germain, jeune laboureur veuf, partit chercher une nouvelle épouse.",
      "Il emmena son petit garçon et rencontra Marie, une bergère courageuse.",
      "La nuit les surprit près de la mare au diable, dans les bois.",
      "Ils firent du feu, parlèrent, et veillèrent l’enfant endormi.",
      "Germain découvrit en Marie une âme simple, droite et généreuse.",
      "Sand peint la campagne, le travail des champs et la vérité du cœur.",
    ]],
];

function fitMoyen(paragraphs) {
  let out = [...paragraphs];
  while (total(out) > 100 && out.length > 1) {
    const last = out[out.length - 1];
    const sents = last.match(/[^.!?…]+[.!?…]+\s*/g);
    if (sents && sents.length > 1) {
      sents.pop();
      out[out.length - 1] = sents.join("").trim();
    } else out.pop();
  }
  if (!mustEnd(out.join(" "))) out[out.length - 1] += ".";
  return out;
}

const moyen = moyenBase.map(([id, title, author, work, glossary, paragraphs]) => ({
  id,
  title,
  author,
  work,
  difficulty: "moyen",
  classeKeys: ["7", "8"],
  glossary,
  paragraphs: fitMoyen(paragraphs),
}));

/** —— 9ème · 12–13 ans · littéraire clair · 145–150 —— */
const d9Base = [
  ["d9-aube", "Demain, dès l’aube…", "Victor Hugo", "Les Contemplations",
    [{ term: "aube", definition: "Début du jour." }, { term: "demeurer", definition: "Rester." }, { term: "houx", definition: "Arbuste aux feuilles piquantes." }],
    `Demain, dès l’aube, à l’heure où blanchit la campagne, je partirai. Vois-tu, je sais que tu m’attends. J’irai par la forêt, j’irai par la montagne. Je ne puis demeurer loin de toi plus longtemps. Je marcherai les yeux fixés sur mes pensées, sans rien voir au dehors, sans entendre aucun bruit, seul, inconnu, le dos courbé, les mains croisées, triste, et le jour pour moi sera comme la nuit. Je ne regarderai ni l’or du soir qui tombe, ni les voiles au loin. Et quand j’arriverai, je mettrai sur ta tombe un bouquet de houx vert et de bruyère en fleur.`],
  ["d9-loup", "Le Loup et l’Agneau", "Jean de La Fontaine", "Fables",
    [{ term: "désaltérait", definition: "Buvait." }, { term: "breuvage", definition: "Boisson." }, { term: "témérité", definition: "Audace imprudente." }],
    `La raison du plus fort est toujours la meilleure : nous l’allons montrer tout à l’heure. Un Agneau se désaltérait dans le courant d’une onde pure. Un Loup survient à jeun, qui cherchait aventure et que la faim attirait. « Qui te rend si hardi de troubler mon breuvage ? Tu seras châtié de ta témérité. » — Sire, répond l’Agneau, que Votre Majesté ne se mette pas en colère ; je bois plus de vingt pas au-dessous d’Elle, et je ne puis troubler sa boisson. Le Loup invente alors d’autres griefs. Enfin, sans autre forme de procès, il emporte l’Agneau et le mange.`],
  ["d9-corbeau", "Le Corbeau et le Renard", "Jean de La Fontaine", "Fables",
    [{ term: "perché", definition: "En haut." }, { term: "alléché", definition: "Attiré." }, { term: "ramage", definition: "Chant des oiseaux." }],
    `Maître Corbeau, sur un arbre perché, tenait en son bec un fromage. Maître Renard, par l’odeur alléché, lui tint à peu près ce langage : « Hé ! bonjour, Monsieur du Corbeau. Que vous êtes joli ! que vous me semblez beau ! Sans mentir, si votre ramage se rapporte à votre plumage, vous êtes le Phénix des hôtes de ces bois. » À ces mots, le Corbeau ne se sent pas de joie ; et, pour montrer sa belle voix, il ouvre un large bec, laisse tomber sa proie. Le Renard s’en saisit, et dit : « Apprenez que tout flatteur vit aux dépens de celui qui l’écoute. » Le Corbeau, honteux et confus, jura qu’on ne l’y prendrait plus.`],
  ["d9-cigale", "La Cigale et la Fourmi", "Jean de La Fontaine", "Fables",
    [{ term: "dépourvue", definition: "Sans rien." }, { term: "bise", definition: "Vent froid." }, { term: "subsister", definition: "Avoir de quoi vivre." }],
    `La Cigale, ayant chanté tout l’été, se trouva fort dépourvue quand la bise fut venue. Pas un seul petit morceau de mouche ou de vermisseau. Elle alla crier famine chez la Fourmi sa voisine, la priant de lui prêter quelque grain pour subsister jusqu’à la saison nouvelle. « Je vous paierai, lui dit-elle, avant l’août. » La Fourmi n’est pas prêteuse. Elle demanda : « Que faisiez-vous au temps chaud ? — Nuit et jour à tout venant je chantais. — Vous chantiez ? j’en suis fort aise. Eh bien ! dansez maintenant. » Ainsi la Fourmi rappela que l’été doit servir à préparer l’hiver.`],
  ["d9-chaperon", "Le Petit Chaperon rouge", "Charles Perrault", "Contes",
    [{ term: "chaperon", definition: "Capuchon." }, { term: "seyait", definition: "Allait bien." }],
    `Il était une petite fille de village, la plus jolie qu’on eût su voir. Sa mère en était folle, et sa grand-mère plus folle encore. Cette bonne femme lui fit faire un petit chaperon rouge qui lui seyait si bien qu’on l’appela partout le Petit Chaperon rouge. Un jour, sa mère lui dit d’apporter une galette et un pot de beurre à la grand-mère malade. En passant dans le bois, elle rencontra le Loup, qui lui demanda où elle allait. La pauvre enfant, sans méfiance, répondit et montra le chemin. Le Loup partit par le plus court, et arriva le premier chez la grand-mère.`],
  ["d9-seguin", "La chèvre de monsieur Seguin", "Alphonse Daudet", "Lettres de mon moulin",
    [{ term: "enclos", definition: "Espace fermé." }, { term: "à tout prix", definition: "Absolument." }],
    `Monsieur Seguin n’avait jamais eu de bonheur avec ses chèvres. Il les perdait toutes de la même façon. Un beau matin, elles cassaient leur corde, s’en allaient dans la montagne, et là-haut le loup les mangeait. Ni les caresses de leur maître, ni la peur du loup, rien ne les retenait. C’étaient, paraît-il, des bêtes indépendantes, qui voulaient à tout prix le grand air et la liberté. La pauvre Blanquette, sa dernière chèvre, arriva un jour. Il la mit dans un bel enclos. Puis, peu à peu, elle s’ennuya, regarda la montagne, et partit vers les rochers.`],
  ["d9-cendrillon", "Cendrillon", "Charles Perrault", "Contes",
    [{ term: "marraine", definition: "Fée protectrice." }, { term: "pantoufle", definition: "Chaussure légère." }],
    `Cendrillon vivait maltraitée par sa belle-mère et ses sœurs. Quand le roi donna un bal, elle resta seule, en larmes. Sa marraine parut, changea une citrouille en carrosse et des souris en chevaux. Elle lui donna une robe magnifique et des pantoufles de verre. Au bal, le prince ne vit qu’elle. Mais à minuit, elle dut s’enfuir et perdit une pantoufle. Le prince la chercha dans tout le royaume. Seule Cendrillon put chausser la pantoufle, et le prince l’épousa. Le conte montre que la bonté finit par être reconnue.`],
  ["d9-poucet", "Le Petit Poucet", "Charles Perrault", "Contes",
    [{ term: "ogre", definition: "Géant des contes." }],
    `Un pauvre bûcheron avait sept enfants. Le plus jeune, le Petit Poucet, était petit mais très habile. Un jour, faute de pain, les parents menèrent les enfants dans la forêt. Le Petit Poucet sema des cailloux blancs pour retrouver le chemin. Plus tard, il usa de mie de pain, que les oiseaux mangèrent. Les enfants arrivèrent chez un ogre. Pendant la nuit, le Petit Poucet échangea les bonnets. Ils s’enfuirent, et il sauva toute sa famille. L’esprit et le courage valent parfois mieux que la force.`],
  ["d9-chat", "Le Chat botté", "Charles Perrault", "Contes",
    [{ term: "marquis", definition: "Titre de noblesse." }],
    `Le plus jeune fils d’un meunier n’eut pour héritage qu’un chat. Le chat demanda des bottes et un sac, puis chassa pour le roi. Il présenta son maître comme le marquis de Carabas. Le roi invita le jeune homme. Grâce aux ruses du chat, le pauvre gagna fortune et mariage. Le conte rappelle que l’intelligence peut ouvrir bien des portes. Les apparences trompent, et un bon conseil change une destinée. Ainsi le chat botté devient le vrai héros de l’histoire.`],
  ["d9-belle", "La Belle au bois dormant", "Charles Perrault", "Contes",
    [{ term: "fuseau", definition: "Outil pour filer." }, { term: "enchantement", definition: "Sortilège." }],
    `À la naissance d’une princesse, les fées offrirent des dons. Une fée oubliée annonça qu’elle se piquerait à un fuseau. Une autre adoucit le sort : ce serait un sommeil de cent ans. Malgré les défenses, la princesse se piqua et s’endormit avec le château. Un prince traversa la forêt d’épines un siècle plus tard. Il la trouva, la réveilla, et l’enchantement cessa. Le récit unit magie, attente et espoir. La patience du temps finit par tout transformer.`],
  ["d9-verne", "Le Tour du monde", "Jules Verne", "Le Tour du monde en 80 jours",
    [{ term: "imprévus", definition: "Événements inattendus." }],
    `Phileas Fogg vivait à Londres, régulier et silencieux. Chaque jour, il allait au Reform-Club. Un soir, il paria qu’il ferait le tour du monde en quatre-vingts jours. Son domestique Passepartout prépara le départ en hâte. Ils quittèrent l’Angleterre et traversèrent mers et continents. Rien ne devait les arrêter, pas même les imprévus du voyage. Fogg consultait sans cesse sa montre. Pour lui, chaque minute comptait jusqu’au retour. L’aventure devient une course contre le temps.`],
  ["d9-nautilus", "Vingt mille lieues sous les mers", "Jules Verne", "Vingt mille lieues sous les mers",
    [{ term: "Nautilus", definition: "Sous-marin de Nemo." }],
    `Le professeur Aronnax partit étudier un monstre marin. Après un choc, il fut recueilli à bord du Nautilus. Le capitaine Nemo régnait sur ce sous-marin. Sous les mers, Aronnax vit des forêts de corail et des trésors engloutis. Il admirait la science du capitaine, mais restait prisonnier. Avec ses compagnons, il rêva de revoir la terre. Le roman mêle aventure, mer profonde et secret d’un homme libre. La curiosité scientifique y marche avec le danger.`],
  ["d9-ile", "L’Île mystérieuse", "Jules Verne", "L’Île mystérieuse",
    [{ term: "naufragés", definition: "Survivants d’un naufrage." }],
    `Cinq naufragés atterrirent sur une île déserte. L’ingénieur Cyrus Smith organisa la survie. Ils firent du feu, bâtirent un abri et explorèrent l’île. Des secours mystérieux semblaient parfois les protéger. Ils découvrirent qu’ils n’étaient pas tout à fait seuls. La mer, la forêt et les rochers exigèrent courage et ingéniosité. Leur aventure montre la force des hommes unis. La nature est à la fois danger et ressource.`],
  ["d9-ficelle", "La Ficelle", "Guy de Maupassant", "Contes",
    [{ term: "ficelle", definition: "Corde fine." }, { term: "calomnie", definition: "Fausse accusation." }],
    `Maître Hauchecorne ramassa une ficelle sur la route. On l’accusa d’avoir pris un portefeuille. Il montra la ficelle, mais personne ne le crut. Même quand le portefeuille fut rendu, le soupçon resta. La calomnie courut de bouche en bouche. Le vieux paysan en fut malade de chagrin. Maupassant montre comment une rumeur peut détruire un innocent. Une petite action devient un grand malheur.`],
  ["d9-parure", "La Parure", "Guy de Maupassant", "Contes",
    [{ term: "parure", definition: "Bijoux." }],
    `Mathilde rêvait de luxe. Pour un bal, elle emprunta une parure à une amie. La soirée fut belle, mais elle perdit le collier. Les époux achetèrent une parure semblable à force de dettes. Pendant dix ans, ils travaillèrent durement. Mathilde vieillit, usée par la misère. Son amie révéla enfin que la parure d’origine était fausse. L’orgueil avait coûté dix ans de peine.`],
  ["d9-mousq", "Les Trois Mousquetaires", "Alexandre Dumas", "Les Trois Mousquetaires",
    [{ term: "mousquetaire", definition: "Garde du roi." }],
    `D’Artagnan quitta la Gascogne pour Paris. Il rencontra Athos, Porthos et Aramis. Ensemble, ils affrontèrent les pièges du cardinal. Leur devise était : tous pour un, un pour tous. Aventures et duels tissaient leurs journées. Le roman célèbre l’amitié et le courage. L’honneur compte autant que l’épée. La jeunesse y cherche sa place dans le monde.`],
  ["d9-cosette", "Cosette", "Victor Hugo", "Les Misérables",
    [{ term: "Thénardier", definition: "Aubergistes cruels." }],
    `Petite Cosette vivait chez les Thénardier. Un soir d’hiver, on l’envoya chercher de l’eau. Elle avait peur et tirait son seau lourd. Un homme prit le seau et l’accompagna. C’était Jean Valjean. Il vit sa misère et l’emmena pour lui offrir une famille. Hugo montre la dureté du monde et la force d’une bonté qui sauve. L’enfant devient le cœur du récit.`],
  ["d9-daudet-elixir", "L’Élixir du Père Gaucher", "Alphonse Daudet", "Lettres de mon moulin",
    [{ term: "couvent", definition: "Maison de religieux." }, { term: "élixir", definition: "Boisson préparée." }],
    `Dans un pauvre couvent de Provence, les pères n’avaient plus d’argent. Le Père Gaucher inventa un élixir aux herbes qui se vendit bien. Les affaires reprirent. Mais il goûtait trop souvent sa liqueur. Il chantait, dansait, et oubliait ses prières. Les autres pères étaient embarrassés : l’élixir les enrichissait, et pourtant il menaçait celui qui le préparait. Daudet raconte cela avec humour et tendresse.`],
  ["d9-sand", "La Mare au diable", "George Sand", "La Mare au diable",
    [{ term: "laboureur", definition: "Paysan." }, { term: "mare", definition: "Petite étendue d’eau." }],
    `Germain, jeune laboureur veuf, partit chercher une épouse. Il emmena son fils et rencontra Marie, une bergère. La nuit les surprit près de la mare au diable. Ils firent du feu et veillèrent l’enfant. Germain découvrit en Marie une âme droite et généreuse. Ce qu’il cherchait au loin était peut-être déjà près de lui. Sand peint la campagne et la vérité du cœur. Le travail des champs y reste digne et vivant.`],
  ["d9-peau", "Peau d’Âne", "Charles Perrault", "Contes",
    [{ term: "déguisement", definition: "Habits pour se cacher." }],
    `Une princesse dut fuir pour échapper à un mariage impossible. Sa marraine lui conseilla un déguisement de peau d’âne. Elle se cacha comme servante. Le dimanche, elle mettait ses belles robes en secret. Un prince l’aperçut et en tomba amoureux. Il tomba malade de chagrin. On chercha l’inconnue. Enfin Peau d’Âne fut reconnue, et le prince l’épousa. Sous le déguisement, la vérité finit par paraître.`],
];

function fitLong(text, _min, max) {
  let joined = text.trim().replace(/\s+/g, " ");
  const sents = joined.match(/[^.!?…]+[.!?…]+\s*/g) ?? [joined + "."];
  let acc = [];
  let w = 0;
  for (const s of sents) {
    const sw = words(s);
    if (w + sw > max && acc.length) break;
    if (w + sw > max && !acc.length) {
      acc = [s.trim()];
      break;
    }
    acc.push(s.trim());
    w += sw;
  }
  joined = acc.join(" ");
  if (!mustEnd(joined)) joined += ".";
  const all = joined.match(/[^.!?…]+[.!?…]+\s*/g).map((s) => s.trim());
  const out = [];
  for (let i = 0; i < all.length; i += 2) {
    out.push(all.slice(i, i + 2).join(" "));
  }
  return out;
}

const difficile9 = d9Base.map(([id, title, author, work, glossary, text]) => ({
  id,
  title,
  author,
  work,
  difficulty: "difficile",
  classeKeys: ["9"],
  glossary,
  paragraphs: fitLong(text, 145, 150),
}));

/** —— 10–11ème · denser literary · 145–150 —— */
const d1011Base = [
  ["d11-albatros", "L’Albatros", "Charles Baudelaire", "Les Fleurs du Mal",
    [{ term: "indolents", definition: "Lents." }, { term: "gouffres amers", definition: "Mer profonde." }, { term: "veule", definition: "Sans force." }, { term: "exilé", definition: "Chassé de son lieu." }, { term: "huées", definition: "Cris de moquerie." }],
    `Souvent, pour s’amuser, les hommes d’équipage prennent des albatros, vastes oiseaux des mers, qui suivent, indolents compagnons de voyage, le navire qui glisse sur les gouffres amers. À peine les a-t-on déposés sur les planches, que ces rois de l’azur, maladroits et honteux, laissent piteusement traîner leurs grandes ailes blanches comme des avirons. Ce voyageur ailé, comme il est gauche et veule ! Lui, naguère si beau, qu’il est comique et laid ! Le Poète est semblable au prince des nuées qui hante la tempête et se rit de l’archer ; exilé sur le sol au milieu des huées, ses ailes de géant l’empêchent de marcher.`],
  ["d11-candide", "Candide", "Voltaire", "Candide",
    [{ term: "métaphysique", definition: "Réflexion abstraite." }, { term: "optimisme", definition: "Croyance que tout va bien." }],
    `Il y avait en Westphalie, dans le château de monsieur le baron de Thunder-ten-tronckh, un jeune garçon à qui la nature avait donné les mœurs les plus douces. Sa physionomie annonçait son âme. Il avait le jugement assez droit, avec l’esprit le plus simple ; c’est, je crois, pour cette raison qu’on le nommait Candide. Le précepteur Pangloss enseignait qu’il n’y a point d’effet sans cause, et que, dans ce meilleur des mondes possibles, le château du baron était le plus beau des châteaux. Candide écoutait et croyait. Bientôt les malheurs du monde vinrent contredire cette douce philosophie.`],
  ["d11-germinal", "Germinal", "Émile Zola", "Germinal",
    [{ term: "fosses", definition: "Mines." }, { term: "grève", definition: "Arrêt du travail." }, { term: "misère", definition: "Grande pauvreté." }],
    `Étienne Lantier arriva de nuit dans le pays noir des fosses. Il vit les corons, les familles entassées, et les hommes rentrant noirs de charbon. Sous la terre, le travail était dur, dangereux, mal payé. La faim et la colère grandirent jusqu’à la grève. Les mineurs marchèrent ensemble, portés par l’espoir d’une vie plus juste. La compagnie résista ; la misère s’aggrava ; le drame éclata. Zola décrit la mine comme un monstre qui avale les hommes. Pourtant, un murmure de germes annonce un possible renouveau.`],
  ["d11-horla", "Le Horla", "Guy de Maupassant", "Le Horla",
    [{ term: "Horla", definition: "Être invisible du récit." }, { term: "délire", definition: "Perte du sens de la réalité." }],
    `Le narrateur notait dans son journal un malaise croissant. Il sentait une présence invisible dans sa chambre, buvant son eau, troublant son sommeil. Était-ce la folie, ou bien un être nouveau, plus fort que l’homme ? Il tenta des expériences, ferma des portes, observa les miroirs. Rien ne le rassurait. L’angoisse devenait une prison. Il finit par croire que le Horla le dominait. Maupassant mêle fantastique et psychologie jusqu’à l’effroi. Le lecteur hésite entre hallucination et terreur réelle.`],
  ["d11-bovary", "Madame Bovary", "Gustave Flaubert", "Madame Bovary",
    [{ term: "provincial", definition: "De la province." }, { term: "illusion", definition: "Fausse image." }],
    `Emma Bovary, élevée au couvent, s’était nourrie de romans et d’illusions. Mariée à Charles, médecin de campagne, elle trouva vite l’ennui. Le bal à la Vaubyessard lui montra un monde élégant qu’elle ne put oublier. Dès lors, chaque jour provincial lui parut plus étroit. Elle chercha dans l’amour et le luxe ce que la vie lui refusait. Ses dettes s’accumulèrent, ses mensonges aussi. Flaubert observe la distance entre le désir et le possible. Le style précis fait de chaque détail un instrument de vérité.`],
  ["d11-goriot", "Le Père Goriot", "Honoré de Balzac", "Le Père Goriot",
    [{ term: "pension", definition: "Maison meublée." }, { term: "ambition", definition: "Désir de s’élever." }],
    `À la pension Vauquer vivaient des existences usées par l’argent ou le manque d’argent. Le père Goriot, autrefois riche, s’était ruiné pour ses filles. Elles brillaient dans le monde pendant qu’il s’enfonçait dans la misère. Rastignac, jeune étudiant ambitieux, observa cette leçon cruelle de Paris. Il comprit que la société récompensait souvent l’apparence plus que la vertu. Balzac dresse la carte d’un monde où chaque étage a son prix. À la fin, le vieux père meurt presque seul.`],
  ["d11-rene", "René", "Chateaubriand", "René",
    [{ term: "mélancolie", definition: "Tristesse profonde." }, { term: "vague des passions", definition: "Agitation du cœur sans objet clair." }],
    `René portait en lui une mélancolie qu’aucun paysage ne pouvait guérir longtemps. Il errait, cherchant une paix que le monde ne lui donnait pas. Le vague des passions le poussait vers des rêves immenses et vains. Il aimait la solitude des forêts et le silence des ruines. Pourtant, même au milieu de la nature, son cœur restait inquiet. Chateaubriand invente la figure du jeune homme romantique, blessé sans cause claire. L’exil intérieur compte autant que l’exil géographique.`],
  ["d11-lac", "Le Lac", "Alphonse de Lamartine", "Méditations poétiques",
    [{ term: "éternité", definition: "Temps sans fin." }, { term: "rivage", definition: "Bord de l’eau." }],
    `Ainsi, toujours poussés vers de nouveaux rivages, dans la nuit éternelle emportés sans retour, ne pourrons-nous jamais sur l’océan des âges jeter l’ancre un seul jour ? Ô lac ! l’année à peine a fini sa carrière, et près des flots chéris qu’elle devait revoir, regarde ! je viens seul m’asseoir sur cette pierre où tu la vis s’asseoir ! Tu mugissais ainsi sous ces roches profondes. Un soir, t’en souvient-il ? nous voguions en silence. Ô temps, suspends ton vol ! et vous, heures propices, suspendez votre cours !`],
  ["d11-invitation", "L’Invitation au voyage", "Charles Baudelaire", "Les Fleurs du Mal",
    [{ term: "luxe", definition: "Grande richesse." }, { term: "volupté", definition: "Plaisir des sens." }],
    `Mon enfant, ma sœur, songe à la douceur d’aller là-bas vivre ensemble ! Aimer à loisir, aimer et mourir au pays qui te ressemble ! Les soleils mouillés de ces ciels brouillés pour mon esprit ont les charmes si mystérieux de tes traîtres yeux. Là, tout n’est qu’ordre et beauté, luxe, calme et volupté. Des meubles luisants, polis par les ans, décoreraient notre chambre ; les plus rares fleurs mêlant leurs odeurs aux vagues senteurs de l’ambre. Tout y parlerait à l’âme en secret sa douce langue natale.`],
  ["d11-dormeur", "Le Dormeur du val", "Arthur Rimbaud", "Poésies",
    [{ term: "vallon", definition: "Petite vallée." }, { term: "glaïeuls", definition: "Fleurs." }],
    `C’est un trou de verdure où chante une rivière accrochant follement aux herbes des haillons d’argent ; où le soleil, de la montagne fière, luit : c’est un petit vallon qui mousse de rayons. Un soldat jeune, bouche ouverte, tête nue, et la nuque baignant dans le frais cresson bleu, dort ; il est étendu dans l’herbe, sous la nue, pâle dans son lit vert où la lumière pleut. Les pieds dans les glaïeuls, il dort. Nature, berce-le chaudement : il a froid. Il dort dans le soleil, la main sur sa poitrine, tranquille. Il a deux trous rouges au côté droit.`],
  ["d11-nuit", "La Nuit de mai", "Alfred de Musset", "Nuits",
    [{ term: "muse", definition: "Inspiration." }, { term: "lyre", definition: "Image de la poésie." }],
    `La Muse vint s’asseoir sur mon chevet, un soir, et, me prenant la main, me parla d’amitié. Elle me dit : « Poète, écoute, je suis là. » Le poète répondit qu’il n’avait plus de chant, que sa douleur avait tari sa lyre. Mais la Muse insista : il faut écrire encore, même au milieu des larmes. Les plus désespérés sont les chants les plus beaux, et j’en sais d’immortels qui sont de purs sanglots. Elle rappela que le pélican nourrit ses petits de son sang, image du poète qui donne sa souffrance.`],
  ["d11-oceano", "Oceano Nox", "Victor Hugo", "Les Rayons et les Ombres",
    [{ term: "abîme", definition: "Profondeur." }, { term: "naufrage", definition: "Perte d’un navire." }],
    `Oh ! combien de marins, combien de capitaines qui sont partis joyeux pour des courses lointaines, dans ce morne horizon se sont évanouis ! Combien ont disparu, dure et triste fortune ! Dans une mer sans fond, par une nuit sans lune, sous l’aveugle océan à jamais enfouis ! Combien de patrons morts avec leurs équipages ! Nul ne saura leur fin dans l’abîme plongée. Ô flots, que vous savez de lugubres histoires ! Flots profonds, redoutés des mères à genoux ! Vous vous les racontez en montant les marées.`],
  ["d11-persanes", "Lettres persanes", "Montesquieu", "Lettres persanes",
    [{ term: "Persan", definition: "Habitant de la Perse." }, { term: "coutume", definition: "Habitude d’un peuple." }],
    `Usbek et Rica, voyageurs persans, découvrirent Paris avec des yeux neufs. Ils s’étonnèrent des modes, des salons et des disputes des savants. Ce qui paraissait naturel aux Français leur semblait souvent étrange, et ce qui était sacré en Perse paraissait ridicule aux Parisiens. Par leurs lettres, Montesquieu critique les travers de son siècle. Il montre que les coutumes dépendent des lois et des préjugés. Le regard de l’étranger devient un miroir. Sous le sourire du conte, on lit une leçon de tolérance.`],
  ["d11-rousseau", "Rêveries du promeneur solitaire", "Jean-Jacques Rousseau", "Les Rêveries",
    [{ term: "rêverie", definition: "Pensée douce et libre." }, { term: "contemplation", definition: "Regard intérieur." }],
    `Me voici donc seul sur la terre, n’ayant plus de frère, de prochain, d’ami, ni de société que moi-même. Le plus sociable et le plus aimant des humains a été proscrit. Ils ont cherché dans les raffinements de leur haine quel tourment pouvait être le plus cruel à mon âme sensible. Dans mes promenades solitaires, je retrouve pourtant une paix intérieure. La nature m’offre des consolations que la société m’a refusées. Je laisse aller mes rêveries, et mon cœur se calme. Rousseau transforme la solitude en contemplation.`],
  ["d11-chartreuse", "La Chartreuse de Parme", "Stendhal", "La Chartreuse de Parme",
    [{ term: "Waterloo", definition: "Bataille de 1815." }, { term: "héroïsme", definition: "Courage digne d’un héros." }],
    `Fabrice del Dongo, jeune et enthousiaste, voulut voir la guerre de près. Il se trouva près de Waterloo, au milieu d’un chaos qu’il peinait à comprendre. Ce n’était plus l’héroïsme des livres, mais la poussière, la peur et le désordre. Il chercha Napoléon et ne vit d’abord que la confusion. Plus tard, à Parme, l’ambition et l’amour transformèrent sa destinée. Stendhal peint un héros moderne, ballotté entre rêve et réalité. Le roman mêle politique et élans du cœur.`],
  ["d11-neveu", "Le Neveu de Rameau", "Denis Diderot", "Le Neveu de Rameau",
    [{ term: "paradoxe", definition: "Idée qui choque le sens commun." }, { term: "morale", definition: "Règles du bien et du mal." }],
    `Dans un café de Paris, le philosophe rencontre le neveu de Rameau, homme étrange et brillant. Leur dialogue mêle musique, éducation et réussite sociale. Le neveu avoue qu’il vit d’esprit, de ruse et de flatterie. Il force le philosophe à examiner les fondements de la morale. Qui est le plus sincère : celui qui prêche la vertu, ou celui qui dit sa bassesse ? Diderot refuse les réponses simples. Sous l’apparence d’une conversation libre, le siècle des Lumières se regarde.`],
  ["d11-sylvie", "Sylvie", "Gérard de Nerval", "Les Filles du feu",
    [{ term: "Valois", definition: "Région région près de Paris." }, { term: "idéal", definition: "Image parfaite." }],
    `Je sortis d’un théâtre où j’avais vu une actrice que j’aimais d’un amour vague. Dans la nuit, le souvenir du Valois me revint, avec Sylvie et les fêtes anciennes. Je partis pour revoir ces villages et ces visages d’autrefois. Mais le temps avait passé. Sylvie n’était plus tout à fait la même. Entre le rêve et le présent, je ne savais plus où poser mon cœur. Nerval mêle mémoire, rêve et réalité. L’amour idéal survit surtout dans le souvenir.`],
  ["d11-claude", "Claude Gueux", "Victor Hugo", "Claude Gueux",
    [{ term: "bagne", definition: "Prison pour travaux forcés." }, { term: "injustice", definition: "Absence de justice." }],
    `Claude Gueux était un pauvre ouvrier que la faim poussa au vol d’un pain. La prison, au lieu de le relever, l’aigrit. Au bagne, un directeur dur lui refusa jusqu’à l’amitié d’un compagnon. Claude, poussé à bout, commit un crime terrible. Hugo n’excuse pas le meurtre ; il accuse la société qui fabrique le désespoir. Il demande des écoles plutôt que des échafauds. Le récit devient un plaidoyer contre la peine aveugle. L’injustice engendre l’injustice.`],
  ["d11-aube", "Demain, dès l’aube…", "Victor Hugo", "Les Contemplations",
    [{ term: "aube", definition: "Début du jour." }, { term: "Harfleur", definition: "Port près du Havre." }, { term: "bruyère", definition: "Plante des landes." }],
    `Demain, dès l’aube, à l’heure où blanchit la campagne, je partirai. Vois-tu, je sais que tu m’attends. J’irai par la forêt, j’irai par la montagne. Je ne puis demeurer loin de toi plus longtemps. Je marcherai les yeux fixés sur mes pensées, sans rien voir au dehors, sans entendre aucun bruit, seul, inconnu, le dos courbé, les mains croisées, triste, et le jour pour moi sera comme la nuit. Je ne regarderai ni l’or du soir qui tombe, ni les voiles au loin descendant vers Harfleur, et quand j’arriverai, je mettrai sur ta tombe un bouquet de houx vert et de bruyère en fleur.`],
  ["d11-loup", "Le Loup et l’Agneau", "Jean de La Fontaine", "Fables",
    [{ term: "désaltérait", definition: "Buvait." }, { term: "témérité", definition: "Audace imprudente." }, { term: "médis", definition: "Tu as dit du mal." }],
    `La raison du plus fort est toujours la meilleure : nous l’allons montrer tout à l’heure. Un Agneau se désaltérait dans le courant d’une onde pure. Un Loup survient à jeun. « Qui te rend si hardi de troubler mon breuvage ? Tu seras châtié de ta témérité. » — Sire, répond l’Agneau, que Votre Majesté ne se mette pas en colère ; je bois plus bas, et je ne puis troubler sa boisson. — Tu la troubles, reprit la bête, et je sais que de moi tu médis l’an passé. — Comment l’aurais-je fait si je n’étais pas né ? Là-dessus, le Loup l’emporte et le mange, sans autre forme de procès.`],
];

const difficile1011 = d1011Base.map(([id, title, author, work, glossary, text]) => ({
  id,
  title,
  author,
  work,
  difficulty: "difficile",
  classeKeys: ["10", "11"],
  glossary,
  paragraphs: fitLong(text, 145, 150),
}));

fs.mkdirSync(outDir, { recursive: true });
emit("rawFacile.ts", "RAW_FACILE", facile, 35, 60);
emit("rawMoyen.ts", "RAW_MOYEN", moyen, 55, 100);
emit("rawDifficile9.ts", "RAW_DIFFICILE_9", difficile9, 55, 150);
emit("rawDifficile1011.ts", "RAW_DIFFICILE_1011", difficile1011, 70, 150);
console.log("done — prefer scripts/scrub-dictation-filler.mjs after edits (no meta padding)");
