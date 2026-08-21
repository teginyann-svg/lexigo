/**
 * Remove meta filler sentences from dictation corpora and append authentic
 * story continuations so word counts stay in band — never pad with classroom filler.
 * Run: node scripts/scrub-dictation-filler.mjs
 */
import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve(import.meta.dirname, "../src/dictation/corpus");

const FILLER_RES = [
  /\s*Les enfants écoutent la fin avec attention\./g,
  /\s*Puis chacun rentre chez soi en silence\./g,
  /\s*Cette leçon reste simple et claire\./g,
  /\s*Les élèves retiennent surtout la leçon du récit\./g,
  /\s*L’histoire se termine sans détour inutile\./g,
  /\s*L'histoire se termine sans détour inutile\./g,
  /\s*Le récit reste clair, et chaque phrase avance sans détour inutile\./g,
];

function words(s) {
  return s
    .replace(/\*/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function scrubJoined(text) {
  let t = text;
  for (const re of FILLER_RES) t = t.replace(re, " ");
  return t.replace(/\s+/g, " ").trim();
}

function toParagraphs(joined) {
  const sents = joined.match(/[^.!?…]+[.!?…]+\s*/g)?.map((s) => s.trim()) ?? [joined];
  const out = [];
  for (let i = 0; i < sents.length; i += 2) {
    out.push(sents.slice(i, i + 2).join(" "));
  }
  return out.filter(Boolean);
}

/** Extra story sentences (never meta) keyed by text id. */
const EXTRA = {
  // —— 6ème ——
  "f-chevre":
    "Elle broute l’herbe sauvage et grimpe sur les rochers. Le soir, le loup rôde déjà près d’elle.",
  "f-lievre":
    "La tortue arrive au but sans se presser. Le lièvre comprend trop tard qu’il a perdu par orgueil.",
  "f-corbeau":
    "Le renard croque le fromage sous l’arbre. Le corbeau reste seul, confus et sans son repas.",
  "f-cigale":
    "La cigale part le ventre vide. Elle apprend trop tard qu’il faut penser à l’hiver.",
  "f-chaperon":
    "Le loup prend le chemin le plus court. Il arrive chez la grand-mère avant la petite fille.",
  "f-cendrillon":
    "Au bal, le prince ne danse qu’avec elle. À minuit, elle fuit et perd une pantoufle de verre.",
  "f-poucet":
    "Les oiseaux mangent les miettes. Plus tard, il use de cailloux blancs pour sauver ses frères.",
  "f-chat":
    "Il offre des lapins au roi. Bientôt, il présente son maître comme un grand seigneur.",
  "f-belle":
    "Tout le château s’endort avec elle. Un siècle plus tard, le prince traverse la forêt d’épines.",
  "f-loup-agneau":
    "La force l’emporte sur la raison. L’agneau innocent ne peut rien contre le loup.",
  "f-renard-raisins":
    "Il s’éloigne le cœur amer. Il préfère mépriser ce qu’il n’a pas pu atteindre.",
  "f-loup-chien":
    "Il s’enfuit vers les bois. Mieux vaut la faim libre qu’un ventre plein sous un maître.",
  "f-chene":
    "Le vent emporte le grand arbre. Le roseau, courbé jusqu’à terre, se relève intact.",
  "f-laitiere":
    "Ses beaux projets s’envolent avec le lait. Elle rentre chez elle, triste et sans rien.",
  "f-rats":
    "Il salue son hôte et regagne ses champs. La paix vaut mieux qu’un festin dangereux.",
  "f-verne":
    "Ils traversent la mer, puis les terres lointaines. Chaque jour compte pour gagner le pari.",
  "f-grenouille":
    "Ses sœurs la voient éclater. L’envie d’égaler le bœuf lui a coûté la vie.",
  "f-mulets":
    "Le mulet à l’or tombe sous les coups. Celui à l’avoine poursuit sa route en paix.",
  "f-barbe":
    "Elle ouvre la porte interdite et découvre un secret terrible. Son mari revient plus tôt que prévu.",
  "f-trois-souhaits":
    "Ils gaspillent les deux derniers souhaits pour réparer le premier. Leur pauvreté reste la même.",

  // —— 7–8ème ——
  "m-corbeau":
    "Il jura, le bec encore ouvert, qu’il se méfierait désormais des louanges trop douces.",
  "m-cigale":
    "Sans grain et sans abri, elle comprit le prix des jours d’été passés sans réserve.",
  "m-chaperon":
    "Le Loup prit le plus court chemin, dévora la grand-mère, puis attendit l’enfant dans le lit.",
  "m-cendrillon":
    "Le prince fit essayer la pantoufle à toutes les jeunes filles du royaume. Seule Cendrillon put la chausser.",
  "m-poucet":
    "Il échangea les couronnes des filles de l’ogre et conduisit ses frères hors du danger.",
  "m-chat":
    "Le roi donna sa fille en mariage au faux marquis, et le chat garda le secret de son maître.",
  "m-barbe":
    "Elle jeta la clef tachée de sang pour cacher sa désobéissance, mais la tache ne partit pas.",
  "m-belle":
    "Les épines s’écartèrent devant le prince ; le château se réveilla comme au premier jour.",
  "m-seguin":
    "Libre enfin, Blanquette monta vers les sommets. Elle ne savait pas que le loup l’attendait.",
  "m-mule":
    "Tout Avignon parla longtemps de ce coup de pied resté sept ans dans la mémoire de la mule.",
  "m-verne80":
    "Tempêtes, retards et poursuites ne ralentirent pas Phileas Fogg. L’horloge seule devait le juger.",
  "m-verne20":
    "Dans les profondeurs, Nemo montrait les merveilles de l’océan, puis refermait sa prison de fer.",
  "m-ile":
    "Ils baptisèrent leur refuge île Lincoln et transformèrent chaque pierre en outil de survie.",
  "m-ficelle":
    "Hauchecorne mourut presque de chagrin, répétant sans cesse qu’il n’avait ramassé qu’une ficelle.",
  "m-parure":
    "Mathilde apprit que dix ans de misère avaient payé un collier de verroterie.",
  "m-mousq":
    "D’Artagnan gagna leur confiance à l’épée, et les quatre amis formèrent bientôt une seule force.",
  "m-cosette":
    "Dans la chambre froide, Valjean vit ses sabots troués et promit de la sauver dès le lendemain.",
  "m-loup":
    "Sans autre forme de procès, la faim du Loup fit taire la justice de l’Agneau.",
  "m-peau":
    "Le prince tomba malade d’amour ; on chercha partout l’inconnue aux robes merveilleuses.",
  "m-sand":
    "Germain comprit qu’il n’avait pas besoin d’aller loin pour trouver une compagne digne et tendre.",

  // —— 9ème ——
  "d9-aube":
    "Je ne puis demeurer loin de toi plus longtemps. Mon cœur marche déjà plus vite que mes pas.",
  "d9-loup":
    "Sans autre forme de procès, le Loup emporte l’Agneau et le mange au fond des bois.",
  "d9-corbeau":
    "Le Corbeau, honteux et confus, jura, mais un peu tard, qu’on ne l’y prendrait plus.",
  "d9-cigale":
    "La Fourmi n’est pas prêteuse ; c’est là son moindre défaut. Elle renvoie la chanteuse à ses danses d’été.",
  "d9-chaperon":
    "Le Loup, arrivé le premier, mangea la grand-mère, se coucha dans son lit et attendit l’enfant.",
  "d9-seguin":
    "Blanquette brouta l’herbe sauvage toute la journée. La nuit venue, le loup parut entre les rochers.",
  "d9-cendrillon":
    "Le prince fit chercher la jeune fille dont le pied chausserait la pantoufle de verre.",
  "d9-poucet":
    "Le Petit Poucet guida ses frères hors de la maison de l’ogre et ramena chez eux un trésor.",
  "d9-chat":
    "Le chat menaça l’ogre, le contraignit à se changer en souris, et le croqua sans pitié.",
  "d9-belle":
    "Le prince s’agenouilla près du lit doré ; la princesse ouvrit les yeux comme au sortir d’un rêve.",
  "d9-verne":
    "À chaque étape, Fogg consultait son carnet. Le temps perdu devait être rattrapé sans faiblesse.",
  "d9-nautilus":
    "Sous la coque du Nautilus, les abîmes montraient leurs trésors et leurs périls au même instant.",
  "d9-ile":
    "Grâce à l’ingénieur, les naufragés firent du feu, forèrent le fer et dressèrent une demeure.",
  "d9-ficelle":
    "Même innocent, Hauchecorne resta marqué : la rumeur avait plus de force que la vérité.",
  "d9-parure":
    "Quand Mathilde avoua la perte, son amie sourit : le collier n’avait valu que cinq cents francs.",
  "d9-mousq":
    "Les quatre compagnons jurèrent de se défendre ensemble contre les embûches du cardinal.",
  "d9-cosette":
    "Valjean paya les Thénardier et emmena Cosette vers Paris, loin des coups et du froid.",
  "d9-daudet-elixir":
    "Le père Gaucher sourit encore, mais le secret de son élixir n’était plus tout à fait innocent.",
  "d9-sand":
    "Au matin, Germain vit Marie autrement : non plus comme une enfant, mais comme une femme de cœur.",
  "d9-peau":
    "On trouva l’anneau dans le gâteau ; Peau d’Âne fut reconnue et le prince l’épousa.",

  // —— 10–11ème ——
  "d11-albatros":
    "Le Poète, pareil à ce prince des nuées, traîne sur la terre ses ailes trop grandes pour marcher.",
  "d11-candide":
    "Candide, chassé du château, découvrit bientôt que le monde n’était pas le meilleur des mondes possibles.",
  "d11-germinal":
    "Sous la terre, les hommes creusaient encore, et la colère mûrissait comme un grain prêt à lever.",
  "d11-horla":
    "Chaque nuit renforçait sa certitude : un être invisible buvait sa vie et volait son sommeil.",
  "d11-bovary":
    "Emma chercha dans l’adultère et les dettes l’éblouissement que le mariage ne lui avait pas donné.",
  "d11-goriot":
    "Rastignac, sur les hauteurs de Paris, lança son défi à la ville qui dévore les cœurs faibles.",
  "d11-rene":
    "Il errait encore, nourri de rêves immenses, incapable de poser son cœur nulle part.",
  "d11-lac":
    "Que le vent gémissant, le roseau flexible, que les parfums légers de ton air embaumé gardent ce souvenir.",
  "d11-invitation":
    "Vois sur ces canaux dormir ces vaisseaux dont l’humeur est vagabonde ; c’est pour assouvir ton moindre désir qu’ils viennent du bout du monde.",
  "d11-dormeur":
    "Il dort dans le soleil, la main sur sa poitrine, tranquille. Il a deux trous rouges au côté droit.",
  "d11-nuit":
    "Rien ne nous rend si grands qu’une grande douleur. Les plus désespérés sont les chants les plus beaux.",
  "d11-oceano":
    "Vous vous les racontez en montant les marées, et c’est ce qui vous fait ces voix désespérées.",
  "d11-persanes":
    "Ainsi le regard de l’étranger démasque les ridicules que l’habitude avait rendus invisibles.",
  "d11-rousseau":
    "Dans le silence des bois, il retrouve enfin une liberté que les hommes lui avaient refusée.",
  "d11-chartreuse":
    "Fabrice comprit plus tard que la bataille vraie n’était pas celle des livres, mais celle du désordre.",
  "d11-neveu":
    "Le neveu force le philosophe à avouer que la société récompense souvent l’adresse plus que la vertu.",
  "d11-sylvie":
    "Entre Adrienne, Sylvie et le présent, le narrateur ne savait plus quelle image était la vraie.",
  "d11-claude":
    "Hugo demande des écoles, du pain et de la justice, plutôt que des prisons qui durcissent les âmes.",
  "d11-aube":
    "Et quand j’arriverai, je mettrai sur ta tombe un bouquet de houx vert et de bruyère en fleur.",
  "d11-loup":
    "Là-dessus, sans autre forme de procès, le Loup emporte l’Agneau et le mange.",
};

const TARGET = {
  "rawFacile.ts": { exportName: "RAW_FACILE", min: 40, max: 60 },
  "rawMoyen.ts": { exportName: "RAW_MOYEN", min: 70, max: 100 },
  "rawDifficile9.ts": { exportName: "RAW_DIFFICILE_9", min: 100, max: 120 },
  "rawDifficile1011.ts": { exportName: "RAW_DIFFICILE_1011", min: 120, max: 150 },
};

function parseFile(fileName) {
  const src = fs.readFileSync(path.join(outDir, fileName), "utf8");
  const exportName = TARGET[fileName].exportName;
  const items = [];
  const re =
    /\{\s*id: "([^"]+)",\s*title: ("(?:\\.|[^"\\])*"),\s*author: ("(?:\\.|[^"\\])*"),\s*work: ("(?:\\.|[^"\\])*"),\s*difficulty: "([^"]+)",\s*classeKeys: \[([^\]]+)\],\s*glossary: \[([\s\S]*?)\],\s*paragraphs: \[([\s\S]*?)\],\s*\}/g;
  let m;
  while ((m = re.exec(src))) {
    const id = m[1];
    const glossary = [];
    const gRe =
      /\{\s*term: ("(?:\\.|[^"\\])*"),\s*definition: ("(?:\\.|[^"\\])*")\s*\}/g;
    let gm;
    while ((gm = gRe.exec(m[7]))) {
      glossary.push({ term: JSON.parse(gm[1]), definition: JSON.parse(gm[2]) });
    }
    const paragraphs = [];
    const pRe = /("(?:\\.|[^"\\])*")/g;
    let pm;
    while ((pm = pRe.exec(m[8]))) {
      paragraphs.push(JSON.parse(pm[1]));
    }
    items.push({
      id,
      title: JSON.parse(m[2]),
      author: JSON.parse(m[3]),
      work: JSON.parse(m[4]),
      difficulty: m[5],
      classeKeys: m[6]
        .split(",")
        .map((s) => s.trim().replace(/"/g, ""))
        .filter(Boolean),
      glossary,
      paragraphs,
    });
  }
  if (items.length !== 20) {
    throw new Error(`${fileName}: parsed ${items.length}, expected 20`);
  }
  return { exportName, items };
}

function fitToBand(joined, min, max) {
  let text = scrubJoined(joined);
  if (!/[.!?…]$/.test(text)) text = `${text}.`;
  const sents = text.match(/[^.!?…]+[.!?…]+\s*/g)?.map((s) => s.trim()) ?? [text];
  const kept = [];
  let w = 0;
  for (const s of sents) {
    const sw = words(s);
    if (w + sw > max && kept.length) break;
    kept.push(s);
    w += sw;
    if (w >= min && w <= max) {
      // keep going until max if more story remains
    }
  }
  if (!kept.length) kept.push(sents[0]);
  let out = kept.join(" ");
  // If still under min, keep all (better short authentic than filler)
  if (words(out) < min) out = sents.join(" ");
  // If over max, cut again strictly
  if (words(out) > max) {
    const cut = [];
    let cw = 0;
    for (const s of sents) {
      const sw = words(s);
      if (cw + sw > max && cut.length) break;
      cut.push(s);
      cw += sw;
    }
    out = cut.join(" ");
  }
  return toParagraphs(out);
}

function emit(fileName, exportName, items, min, max) {
  for (const item of items) {
    const n = words(item.paragraphs.join(" "));
    if (n < min - 5) {
      console.warn(`WARN ${item.id}: ${n}w (want ~${min}-${max})`);
    }
    if (n > max) throw new Error(`${item.id}: ${n} > ${max}`);
    if (!/[.!?…]$/.test(item.paragraphs.join(" ").trim())) {
      throw new Error(`${item.id}: must end with sentence punctuation`);
    }
  }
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
  console.log("wrote", fileName);
}

for (const [fileName, cfg] of Object.entries(TARGET)) {
  const { exportName, items } = parseFile(fileName);
  for (const item of items) {
    let joined = scrubJoined(item.paragraphs.join(" "));
    const extra = EXTRA[item.id] ? scrubJoined(EXTRA[item.id]) : "";
    if (extra && !joined.includes(extra.slice(0, Math.min(28, extra.length)))) {
      joined = `${joined} ${extra}`.replace(/\s+/g, " ").trim();
    }
    item.paragraphs = fitToBand(joined, cfg.min, cfg.max);
    console.log(
      item.id,
      words(item.paragraphs.join(" ")),
      "←",
      cfg.min + "-" + cfg.max,
    );
  }
  emit(fileName, exportName, items, cfg.min, cfg.max);
}

console.log("scrub done");
