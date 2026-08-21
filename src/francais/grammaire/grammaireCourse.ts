/**
 * Curriculum Français — Grammaire (cours).
 * Emphase : entourer les mots importants avec `**…**` (rendu en gras).
 */

import type { CourseLessonTable } from "../courseLessonTable";

export type GrammaireLessonSection = {
  title: string;
  body: string[];
  bullets?: string[];
  quote?: string;
  /** Tableau de comparaison / synthèse. */
  table?: CourseLessonTable;
};

export type GrammaireLesson = {
  id: string;
  title: string;
  summary: string;
  sections: GrammaireLessonSection[];
  /** Si défini, visible seulement pour ces classes (clés USER_CLASSES, ex. `"9"`). */
  classeKeys?: readonly string[];
};

export const GRAMMAIRE_LESSONS: readonly GrammaireLesson[] = [
  {
    id: "types-formes-phrases",
    title: "Les types de phrases et les formes de phrases",
    summary:
      "Distinguer le type (intention) et la forme (construction) d’une phrase.",
    classeKeys: ["9"],
    sections: [
      {
        title: "Objectif d’apprentissage",
        body: [
          "À la fin du cours, l’élève doit pouvoir **identifier le type** d’une phrase et **repérer sa ou ses formes**.",
        ],
      },
      {
        title: "Type et forme",
        body: [
          "Une phrase possède toujours un **type**. Elle peut aussi avoir une ou plusieurs **formes**.",
          "**À retenir** : **le type indique ce que fait la phrase. La forme indique comment elle est construite.**",
        ],
      },
      {
        title: "1. La phrase déclarative",
        body: [
          "Elle sert à **donner une information** ou à raconter un fait.",
        ],
        quote: "Le bus arrive à huit heures.",
        bullets: ["**Déclarative = informer.**"],
      },
      {
        title: "2. La phrase interrogative",
        body: [
          "Elle sert à **poser une question**.",
          "Elle se termine généralement par un **point d’interrogation (?)**.",
        ],
        quote: "Est-ce que tu viens demain ?",
        bullets: ["**Interrogative = questionner.**"],
      },
      {
        title: "3. La phrase exclamative",
        body: [
          "Elle sert à **exprimer une émotion forte** : joie, surprise, colère, peur, admiration…",
        ],
        quote: "Quelle belle journée !",
        bullets: ["**Exclamative = exprimer une émotion.**"],
      },
      {
        title: "4. La phrase impérative",
        body: [
          "Elle sert à **donner un ordre, un conseil ou une consigne**.",
          "Le sujet est souvent absent.",
        ],
        quote: "Ferme la porte, s’il te plaît.",
        bullets: ["**Impérative = ordonner ou conseiller.**"],
      },
      {
        title: "5. Forme affirmative / négative",
        body: [
          "La forme indique **comment la phrase est construite**. Une phrase peut avoir **plusieurs formes** en même temps.",
          "Une phrase **affirmative** affirme quelque chose. Une phrase **négative** nie quelque chose.",
          "Les négations utilisent souvent : **ne… pas – ne… plus – ne… jamais – ne… rien**.",
        ],
        quote: "Lina vient demain. / Lina ne vient pas demain.",
      },
      {
        title: "6. Forme active / passive",
        body: [
          "À la **forme active**, le sujet **fait** l’action.",
          "À la **forme passive**, le sujet **subit** l’action.",
        ],
        quote: "Léa lance le ballon. / Le ballon est lancé par Léa.",
      },
      {
        title: "7. Forme neutre / emphatique",
        body: [
          "La forme **neutre** présente simplement l’information.",
          "La forme **emphatique** met un élément **en valeur**.",
        ],
        quote: "J’aime ce livre. / C’est ce livre que j’aime.",
      },
      {
        title: "8. Type ou forme ?",
        body: ["Quelques exemples :"],
        table: {
          headers: ["Phrase", "Type", "Forme(s)"],
          rows: [
            ["Il vient demain.", "Déclarative", "Affirmative"],
            ["Ne viens pas demain !", "Impérative", "Négative"],
            ["Est-ce que tu as fini ?", "Interrogative", "Affirmative"],
            [
              "Le match est gagné par notre équipe.",
              "Déclarative",
              "Affirmative, passive",
            ],
            [
              "C’est Paul qui a gagné.",
              "Déclarative",
              "Affirmative, emphatique",
            ],
          ],
        },
      },
      {
        title: "9. Comment analyser une phrase ?",
        body: [],
        bullets: [
          "1. Cherche son **intention** (informer, questionner, émotion, ordre).",
          "2. Trouve son **type** (déclarative, interrogative, exclamative, impérative).",
          "3. Cherche sa **forme** (affirmative / négative ; active / passive ; neutre / emphatique).",
        ],
      },
      {
        title: "En quelques mots",
        body: [
          "**À retenir** : **Le type indique l’intention de la phrase. La forme indique sa construction.**",
        ],
        bullets: [
          "**Types** : déclarative – interrogative – exclamative – impérative",
          "**Formes** : affirmative / négative · active / passive · neutre / emphatique",
        ],
      },
    ],
  },
  {
    id: "forme-active-passive",
    title: "La forme active et la forme passive",
    summary:
      "Reconnaître l’actif et le passif, transformer une phrase, et accorder le participe passé.",
    classeKeys: ["9"],
    sections: [
      {
        title: "Objectif d’apprentissage",
        body: [
          "À la fin du cours, l’élève doit pouvoir **reconnaître** une phrase à la **forme active** ou **passive**, **transformer** l’actif en passif, et **accorder** le participe passé au passif.",
        ],
      },
      {
        title: "1. La forme active",
        body: [
          "Une phrase est à la **forme active** lorsque le **sujet fait l’action**.",
        ],
        quote: "Léa lance le ballon.",
        bullets: [
          "Sujet : **Léa**",
          "Action : **lance**",
          "CVD (complément de verbe direct) : **le ballon**",
          "Léa fait l’action : la phrase est **active**.",
          "**À retenir** : **actif = le sujet agit.**",
        ],
      },
      {
        title: "2. La forme passive",
        body: [
          "Une phrase est à la **forme passive** lorsque le **sujet subit l’action**.",
        ],
        quote: "Le ballon est lancé par Léa.",
        bullets: [
          "Sujet : **le ballon**",
          "Verbe : **est lancé**",
          "Complément d’agent : **par Léa**",
          "Le ballon subit l’action : la phrase est **passive**.",
          "**À retenir** : **passif = le sujet subit l’action.**",
        ],
      },
      {
        title: "3. Comment reconnaître la forme passive ?",
        body: ["On trouve souvent :"],
        bullets: [
          "le verbe **être** ;",
          "un **participe passé** ;",
          "parfois un complément introduit par **par**.",
        ],
        quote: "La porte est fermée par le gardien.",
      },
      {
        title: "Attention : être n’est pas toujours passif",
        body: [
          "Une phrase avec **être** n’est **pas toujours** passive.",
        ],
        quote: "Lina est fatiguée.",
        bullets: [
          "Ici, « fatiguée » décrit l’**état** de Lina.",
          "La phrase n’est **pas** passive.",
        ],
      },
      {
        title: "4. Transformer l’actif en passif",
        body: ["Exemple de départ :"],
        quote: "Léa lance le ballon.",
        bullets: [
          "1. Le **CVD** (complément de verbe direct) devient le **sujet** → *Le ballon…*",
          "2. Le verbe devient **être + participe passé** → *Le ballon est lancé…*",
          "3. L’ancien sujet devient le **complément d’agent** → *Le ballon est lancé par Léa.*",
        ],
      },
      {
        title: "Schéma",
        body: [
          "**Actif** : sujet + verbe + CVD → *Léa + lance + le ballon.*",
          "**Passif** : CVD devenu sujet + être + participe passé + par + ancien sujet → *Le ballon + est lancé + par Léa.*",
        ],
      },
      {
        title: "5. L’accord du participe passé",
        body: [
          "À la forme passive, le participe passé **s’accorde avec le sujet**.",
        ],
        bullets: [
          "*Le ballon est lancé.*",
          "*La balle est lancée.*",
          "*Les ballons sont lancés.*",
          "*Les balles sont lancées.*",
        ],
      },
      {
        title: "6. Quelles phrases peut-on transformer ?",
        body: [
          "On transforme surtout les phrases dont le verbe possède un **CVD** (complément de verbe direct).",
        ],
        quote: "Léa mange une pomme. → Une pomme est mangée par Léa.",
        bullets: [
          "Mais : *Léa dort.* — il n’y a **pas de CVD**.",
          "La transformation au passif n’est **normalement pas possible**.",
        ],
      },
      {
        title: "7. Comparaison",
        body: ["Quelques exemples :"],
        table: {
          headers: ["Phrase", "Forme", "Pourquoi ?"],
          rows: [
            [
              "Le professeur corrige les exercices.",
              "Active",
              "Le professeur fait l’action.",
            ],
            [
              "Les exercices sont corrigés par le professeur.",
              "Passive",
              "Les exercices subissent l’action.",
            ],
            ["La pluie inonde la route.", "Active", "La pluie fait l’action."],
            [
              "La route est inondée par la pluie.",
              "Passive",
              "La route subit l’action.",
            ],
          ],
        },
      },
      {
        title: "En quelques mots",
        body: [
          "**À retenir** : **À l’actif, le sujet agit. Au passif, le sujet subit l’action.**",
        ],
        bullets: [
          "**Forme active** → le sujet fait l’action.",
          "**Forme passive** → le sujet subit l’action.",
          "Au passif : généralement **être + participe passé**.",
          "L’ancien sujet peut devenir le **complément d’agent** (souvent **par**).",
          "Le participe passé **s’accorde avec le sujet**.",
        ],
      },
    ],
  },
  {
    id: "phrase-simple-complexe",
    title: "La phrase simple et la phrase complexe",
    summary:
      "Distinguer phrase simple et phrase complexe en repérant les verbes conjugués (et les infinitifs).",
    classeKeys: ["9"],
    sections: [
      {
        title: "Objectif d’apprentissage",
        body: [
          "À la fin du cours, l’élève doit pouvoir **distinguer une phrase simple d’une phrase complexe** en **repérant les verbes conjugués**.",
        ],
      },
      {
        title: "Repérer les verbes conjugués",
        body: [
          "Pour distinguer une phrase simple d’une phrase complexe, il faut surtout **repérer les verbes conjugués**.",
        ],
      },
      {
        title: "1. La phrase simple",
        body: [
          "Une **phrase simple** contient **un seul verbe conjugué**.",
        ],
        quote: "Lina lit un livre.",
        bullets: [
          "Verbe conjugué : **lit**",
          "→ 1 verbe conjugué = **phrase simple**",
          "**À retenir** : **Phrase simple = un seul verbe conjugué.**",
        ],
      },
      {
        title: "2. La phrase complexe",
        body: [
          "Une **phrase complexe** contient **plusieurs verbes conjugués**.",
        ],
        quote: "Lina lit un livre pendant que son frère regarde la télévision.",
        bullets: [
          "Verbes conjugués : **lit** et **regarde**",
          "→ 2 verbes conjugués = **phrase complexe**",
          "**À retenir** : **Phrase complexe = plusieurs verbes conjugués.**",
        ],
      },
      {
        title: "3. Attention aux verbes à l’infinitif",
        body: [
          "Un verbe à l’**infinitif** ne compte pas comme un verbe conjugué.",
        ],
        quote: "Lina veut lire ce livre.",
        bullets: [
          "**veut** → verbe conjugué ;",
          "**lire** → infinitif.",
          "Il n’y a donc qu’un seul verbe conjugué.",
          "→ La phrase est **simple**.",
        ],
      },
      {
        title: "4. Les propositions",
        body: [
          "Dans une phrase complexe, chaque groupe organisé autour d’un verbe conjugué forme généralement une **proposition**.",
        ],
        quote: "Il pleut / mais nous sortons.",
        bullets: [
          "« Il pleut » → première proposition ;",
          "« nous sortons » → deuxième proposition.",
        ],
      },
      {
        title: "5. Comment les propositions sont-elles reliées ?",
        body: ["Elles peuvent être reliées :"],
        bullets: [
          "par un mot : **et, mais, ou, car, parce que, quand, si…**",
          "par la ponctuation : **virgule, point-virgule, deux-points…**",
        ],
        quote:
          "Je reste à la maison parce qu’il pleut. / Le soleil se couche, la ville s’éclaire.",
      },
      {
        title: "6. Méthode",
        body: ["Pour analyser une phrase :"],
        bullets: [
          "1. Repère les verbes.",
          "2. Vérifie lesquels sont conjugués.",
          "3. Compte les verbes conjugués.",
          "4. Classe la phrase.",
          "**1 verbe conjugué → phrase simple**",
          "**2 verbes conjugués ou plus → phrase complexe**",
        ],
      },
      {
        title: "7. Comparaison",
        body: ["Quelques exemples :"],
        table: {
          headers: ["Phrase", "Verbes conjugués", "Résultat"],
          rows: [
            ["Le chat dort.", "dort", "Simple"],
            [
              "Le chat dort pendant que le chien joue.",
              "dort / joue",
              "Complexe",
            ],
            ["Je veux partir.", "veux", "Simple"],
            ["Je pars car il est tard.", "pars / est", "Complexe"],
          ],
        },
      },
      {
        title: "En quelques mots",
        body: [
          "**À retenir** : **1 verbe conjugué = phrase simple. Plusieurs verbes conjugués = phrase complexe.**",
        ],
        bullets: [
          "**Phrase simple** → un seul verbe conjugué.",
          "**Phrase complexe** → plusieurs verbes conjugués.",
          "Un **infinitif** ne compte pas comme verbe conjugué.",
          "Dans une phrase complexe, chaque verbe conjugué correspond généralement à une **proposition**.",
        ],
      },
    ],
  },
  {
    id: "juxtaposition-coordination-subordination",
    title: "Juxtaposition, coordination et subordination",
    summary:
      "Relier les propositions d’une phrase complexe : ponctuation, conjonction de coordination, ou subordination.",
    classeKeys: ["9"],
    sections: [
      {
        title: "Objectif d’apprentissage",
        body: [
          "À la fin du cours, l’élève doit pouvoir **reconnaître** si les propositions d’une phrase complexe sont reliées par **juxtaposition**, **coordination** ou **subordination**.",
        ],
      },
      {
        title: "Trois façons de relier les propositions",
        body: [
          "Dans une phrase complexe, plusieurs propositions peuvent être reliées de différentes façons. Les trois principales sont la **juxtaposition**, la **coordination** et la **subordination**.",
        ],
      },
      {
        title: "1. La juxtaposition",
        body: [
          "Une juxtaposition relie deux propositions grâce à un **signe de ponctuation**, sans mot de liaison.",
        ],
        quote: "Il pleut, je reste à la maison.",
        bullets: [
          "Les signes fréquents sont : la virgule (**,**), le point-virgule (**;**), les deux-points (**:**).",
          "**À retenir** : **juxtaposition = ponctuation.**",
        ],
      },
      {
        title: "2. La coordination",
        body: [
          "La coordination relie deux propositions de **même niveau** grâce à un mot de coordination.",
        ],
        quote: "Il pleut donc je reste à la maison.",
        bullets: [
          "Les principales conjonctions de coordination sont : **mais, ou, et, donc, or, ni, car**.",
          "**À retenir** : **coordination = mot de coordination.**",
        ],
      },
      {
        title: "3. La subordination",
        body: [
          "Dans la subordination, une proposition **dépend d’une autre**.",
          "La proposition qui dépend est appelée **proposition subordonnée**.",
        ],
        quote: "Je reste à la maison parce qu’il pleut.",
        bullets: [
          "La subordonnée peut être introduite par : **parce que, quand, lorsque, si, comme, que, puisque…**",
          "**À retenir** : **subordination = une proposition dépend d’une autre.**",
        ],
      },
      {
        title: "4. Comparaison",
        body: ["Quelques exemples :"],
        table: {
          headers: ["Procédé", "Comment ?", "Exemple"],
          rows: [
            ["Juxtaposition", "Ponctuation", "Il pleut, je reste."],
            ["Coordination", "Mot de coordination", "Il pleut donc je reste."],
            [
              "Subordination",
              "Une proposition dépend d’une autre",
              "Je reste parce qu’il pleut.",
            ],
          ],
        },
      },
      {
        title: "5. Comment les reconnaître ?",
        body: [
          "**1.** Repère les **verbes conjugués** pour trouver les propositions.",
          "**2.** Regarde ce qui relie les propositions.",
        ],
        bullets: [
          "ponctuation → **juxtaposition**",
          "mais, ou, et, donc, or, ni, car → **coordination**",
          "parce que, quand, si, que… + proposition dépendante → **subordination**",
        ],
      },
      {
        title: "6. Coordination ou subordination ?",
        body: [
          "Dans la **coordination**, les propositions sont au même niveau.",
        ],
        quote: "Il pleut mais nous sortons.",
        bullets: [
          "Dans la **subordination**, une proposition dépend de l’autre.",
          "Exemple : *Nous sortons même s’il pleut.*",
        ],
      },
      {
        title: "En quelques mots",
        body: [
          "**À retenir** : **Juxtaposition = ponctuation. Coordination = mot de coordination. Subordination = dépendance entre propositions.**",
        ],
        bullets: [
          "**Juxtaposition** → propositions reliées par un signe de ponctuation.",
          "**Coordination** → propositions reliées par une conjonction de coordination.",
          "**Subordination** → une proposition dépend d’une autre (mot subordonnant).",
        ],
      },
    ],
  },
  {
    id: "mots-variables",
    title: "Les mots variables",
    summary:
      "Nom, déterminant, adjectif, verbe et pronom — les classes qui changent de forme.",
    classeKeys: ["9"],
    sections: [
      {
        title: "Objectif d’apprentissage",
        body: [
          "À la fin du cours, l’élève doit pouvoir **reconnaître les classes de mots variables**.",
        ],
      },
      {
        title: "Qu’est-ce qu’un mot variable ?",
        body: [
          "Un mot **variable** change de forme selon le **genre**, le **nombre** ou la **personne**.",
          "Les classes variables sont : **nom, déterminant, adjectif, verbe, pronom**.",
        ],
      },
      {
        title: "1. Tableau des mots variables",
        body: ["Critères et exemples :"],
        table: {
          headers: ["Classe", "Critères d’identification", "Exemples"],
          rows: [
            [
              "**Nom**",
              "Désigne une réalité concrète ou abstraite ; souvent précédé d’un déterminant ; a un genre ; se met en général au pluriel.",
              "école, vélo, joie · **un** cartable, **la** joie · **les** écoles",
            ],
            [
              "**Déterminant**",
              "Précède le nom ; marque le genre, le nombre, la quantité, la possession…",
              "**un** parc, **cette** élève, **mes** livres, **trois** ballons",
            ],
            [
              "**Adjectif**",
              "Caractérise le nom (qualité, taille, couleur…) ; s’accorde en genre et en nombre.",
              "un **grand** stade · des **grandes** salles",
            ],
            [
              "**Verbe**",
              "Noyau de la phrase ; exprime une action ou un état ; varie en personne.",
              "Noah **court**. · Maya **est** contente.",
            ],
            [
              "**Pronom**",
              "Désigne une personne ou remplace un élément déjà nommé.",
              "**je**, **tu**, **nous** · **il**, **elle**, **celui-ci**, **qui**, **que**",
            ],
          ],
        },
      },
      {
        title: "2. Exemple",
        body: ["Repère chaque classe dans la phrase :"],
        quote: "Cette jeune athlète gagne la course.",
        bullets: [
          "**Cette** → déterminant",
          "**jeune** → adjectif",
          "**athlète** → nom",
          "**gagne** → verbe",
          "**la** → déterminant",
          "**course** → nom",
        ],
      },
      {
        title: "En quelques mots",
        body: [
          "**À retenir** : **Les mots variables changent de forme selon le genre, le nombre ou la personne.**",
        ],
        bullets: [
          "**Variables** : nom, déterminant, adjectif, verbe, pronom.",
          "Le **nom** est souvent précédé d’un **déterminant**.",
          "L’**adjectif** s’accorde ; le **verbe** varie en personne ; le **pronom** reprend ou désigne.",
        ],
      },
    ],
  },
  {
    id: "groupes-mots",
    title: "Les groupes de mots",
    summary:
      "GN, groupe adjectival, verbal, adverbial et groupes prépositionnels — autour d’un noyau.",
    classeKeys: ["9"],
    sections: [
      {
        title: "Objectif d’apprentissage",
        body: [
          "À la fin du cours, l’élève doit pouvoir **repérer les principaux groupes** (GN, adjectival, verbal, adverbial, prépositionnels).",
        ],
      },
      {
        title: "1. Les groupes : qu’est-ce que c’est ?",
        body: [
          "Un **groupe** est un ensemble de mots organisés autour d’un **noyau** (souvent un nom, un adjectif, un verbe ou un adverbe).",
          "Les expansions précisent le noyau.",
        ],
      },
      {
        title: "2. Groupe nominal (GN)",
        body: [
          "Le **groupe nominal** est formé d’un **déterminant + nom** (groupe minimal), parfois avec des **expansions** (adjectif, complément, relative…).",
        ],
        quote: "un vélo · un grand vélo · le vélo de Lina · une élève qui court vite",
        bullets: ["**À retenir** : **GN = déterminant + nom (+ expansions).**"],
      },
      {
        title: "3. Groupe adjectival",
        body: [
          "Le **groupe adjectival** est formé d’un **adjectif + ses expansions** (adverbe, groupe prépositionnel, subordonnée…).",
        ],
        quote: "très fier · fier de son résultat · content que tu viennes",
      },
      {
        title: "4. Groupe verbal",
        body: [
          "Le **groupe verbal** est formé du **verbe et de ses compléments**.",
        ],
        quote: "Sara a rangé sa chambre.",
        bullets: [
          "Groupe verbal : **a rangé sa chambre**.",
          "Le verbe **a rangé** est le noyau ; **sa chambre** est un complément (CVD).",
        ],
      },
      {
        title: "5. Groupe adverbial",
        body: [
          "Le **groupe adverbial** est formé d’un **adverbe + ses expansions**.",
        ],
        quote:
          "fort heureusement · heureusement pour cette équipe · heureusement que j’ai révisé",
      },
      {
        title: "6. Groupes prépositionnels",
        body: [
          "Quand une **préposition** précède un groupe nominal, on parle de **groupe nominal prépositionnel**.",
          "Quand une **préposition** précède un infinitif, on parle de **groupe infinitif prépositionnel**.",
        ],
        quote:
          "Par un matin frais, Adam lit près de la fenêtre. / On lui a demandé de venir.",
        bullets: [
          "**Par un matin frais**, **près de la fenêtre** → groupes nominaux prépositionnels.",
          "**de venir** → groupe infinitif prépositionnel.",
        ],
      },
      {
        title: "En quelques mots",
        body: [
          "**À retenir** : **Les groupes s’organisent autour d’un noyau.**",
        ],
        bullets: [
          "**GN** → déterminant + nom (+ expansions).",
          "**Groupe adjectival** → adjectif + expansions.",
          "**Groupe verbal** → verbe + compléments.",
          "**Groupe adverbial** → adverbe + expansions.",
          "**Prépositionnels** → préposition + GN ou infinitif.",
        ],
      },
    ],
  },
  {
    id: "mots-invariables",
    title: "Les mots invariables",
    summary:
      "Adverbe, conjonctions, préposition et interjection — des mots qui ne changent pas de forme.",
    classeKeys: ["9"],
    sections: [
      {
        title: "Objectif d’apprentissage",
        body: [
          "À la fin du cours, l’élève doit pouvoir **reconnaître les classes de mots invariables**.",
        ],
      },
      {
        title: "Qu’est-ce qu’un mot invariable ?",
        body: [
          "Un mot **invariable** ne change **ni** de genre **ni** de nombre.",
          "Les classes invariables sont : **adverbe, conjonction de coordination, conjonction de subordination, préposition, interjection**.",
        ],
      },
      {
        title: "1. Tableau des mots invariables",
        body: ["Critères et exemples :"],
        table: {
          headers: ["Classe", "Critères d’identification", "Exemples"],
          rows: [
            [
              "**Adverbe**",
              "Précise un verbe, un adjectif ou un autre adverbe ; peut marquer l’intensité, le temps, le lieu, ou relier deux idées.",
              "court **vite** · **très** fatigué · **puis** · **aussitôt**",
            ],
            [
              "**Conjonction de coordination**",
              "Relie des mots ou des groupes de même niveau, ou deux propositions.",
              "**mais, ou, et, donc, or, ni, car**",
            ],
            [
              "**Conjonction de subordination**",
              "Introduit une proposition subordonnée.",
              "**que, quand, comme, lorsque, si, parce que, pour que…**",
            ],
            [
              "**Préposition**",
              "Introduit un nom, un groupe nominal, un pronom ou un infinitif.",
              "**à, avec, chez, dans, de, en, par, pour, sans, sous**",
            ],
            [
              "**Interjection**",
              "Exprime un sentiment ou une émotion ; souvent suivie d’un point d’exclamation.",
              "**ah !** · **oh !** · **ouf !**",
            ],
          ],
        },
      },
      {
        title: "2. Exemple",
        body: ["Repère chaque classe dans la phrase :"],
        quote: "Ouf ! Noah court vite dans le parc parce qu’il pleut.",
        bullets: [
          "**Ouf !** → interjection",
          "**vite** → adverbe",
          "**dans** → préposition",
          "**parce que** → conjonction de subordination",
        ],
      },
      {
        title: "3. Méthode",
        body: ["Pour classer un mot :"],
        bullets: [
          "1. Le mot **change-t-il** de forme ?",
          "2. Si non → classe **invariable**.",
          "3. Regarde son rôle : précise ? relie ? introduit ? exprime une émotion ?",
        ],
      },
      {
        title: "En quelques mots",
        body: [
          "**À retenir** : **Les mots invariables gardent la même forme.**",
        ],
        bullets: [
          "**Adverbe** → précise (vite, très, aussitôt…).",
          "**Coordination** → mais, ou, et, donc, or, ni, car.",
          "**Subordination** → que, quand, si, parce que…",
          "**Préposition** → à, de, dans, pour…",
          "**Interjection** → ah !, oh !, ouf !",
        ],
      },
    ],
  },
];

export function getGrammaireLesson(lessonId: string): GrammaireLesson | undefined {
  return GRAMMAIRE_LESSONS.find((l) => l.id === lessonId);
}

export function listGrammaireLessons(classeKey?: string): readonly GrammaireLesson[] {
  if (!classeKey) return GRAMMAIRE_LESSONS;
  return GRAMMAIRE_LESSONS.filter((lesson) => {
    if (!lesson.classeKeys || lesson.classeKeys.length === 0) return true;
    return lesson.classeKeys.includes(classeKey);
  });
}
