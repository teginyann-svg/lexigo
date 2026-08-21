/**
 * Curriculum Français — Textes (cours).
 * Disponible 6ème–11ème.
 *
 * Emphase : entourer les mots importants avec `**…**` (rendu en gras).
 */

import type { TextesGenreId } from "./genresRecognitionQuiz.types";
import type { CourseLessonTable } from "../courseLessonTable";

export type TextesLessonSection = {
  title: string;
  body: string[];
  bullets?: string[];
  /** Citation / exemple mis en avant (EB Garamond). */
  quote?: string;
  /** Tableau de comparaison / synthèse. */
  table?: CourseLessonTable;
  /** Illustration couverture / journal (mêmes visuels que l’exercice genres). */
  illustrationGenreId?: TextesGenreId;
  illustrationAlt?: string;
  /** Schéma / image sous le contenu (chemin relatif à `public/`). */
  schemaImage?: string;
  schemaAlt?: string;
};

export type TextesLesson = {
  id: string;
  title: string;
  summary: string;
  sections: TextesLessonSection[];
  /** Si défini, visible seulement pour ces classes (clés USER_CLASSES, ex. `"9"`). */
  classeKeys?: readonly string[];
};

/** Premier cours — Les genres de texte. */
export const TEXTES_LESSONS: readonly TextesLesson[] = [
  {
    id: "genres-de-texte",
    title: "Les genres de texte",
    summary:
      "Reconnaître les principaux genres et leur intention : narratif, descriptif, informatif / explicatif, argumentatif, injonctif, poétique, dialogué.",
    sections: [
      {
        title: "Objectif d’apprentissage",
        body: [
          "À la fin du cours, l’élève doit pouvoir **reconnaître** les principaux **genres de texte** et **expliquer** leur **intention principale**.",
        ],
      },
      {
        title: "Qu’est-ce qu’un genre de texte ?",
        body: [
          "Un **genre de texte** correspond à l’**intention principale** de l’auteur.",
          "Un même texte peut contenir plusieurs caractéristiques. Il faut identifier l’**intention dominante** du texte.",
        ],
        bullets: [
          "1. **narratif** : **raconter**",
          "2. **descriptif** : **décrire**",
          "3. **informatif / explicatif** : **informer** ou **expliquer**",
          "4. **argumentatif** : **convaincre** ou **défendre une opinion**",
          "5. **injonctif** : **donner des consignes**",
          "6. **poétique** : **jouer avec la langue** et **exprimer des émotions**",
          "7. **dialogué** : **faire parler** des personnes ou des personnages",
        ],
      },
      {
        title: "1. Le texte narratif",
        illustrationGenreId: "narratif",
        illustrationAlt: "Couverture de conte du temps passé",
        body: [
          "**Intention** : **raconter**.",
          "Le texte **narratif** raconte une **histoire** : des personnages vivent des événements dans le temps.",
          "On y trouve souvent une **situation initiale**, des **péripéties**, puis un **dénouement**.",
        ],
        bullets: [
          "**Indices** fréquents : puis, ensuite, soudain, un jour…",
          "**Temps du récit** : passé composé, imparfait, passé simple…",
          "**Exemples** : conte, roman, nouvelle, récit d’aventure",
        ],
      },
      {
        title: "2. Le texte descriptif",
        illustrationGenreId: "descriptif",
        illustrationAlt: "Couverture du roman Notre-Dame de Paris",
        body: [
          "**Intention** : **décrire**.",
          "Le texte **descriptif** fait voir un lieu, un objet, une personne ou une ambiance.",
          "Il privilégie les **détails sensibles** (vue, sons, odeurs) et les expansions du nom (adjectifs, compléments).",
        ],
        bullets: [
          "**Indices** : il y a, on voit, grand, sombre, au fond de…",
          "Peu d’action : le texte « pose » une **image**",
          "**Exemples** : portrait, description de paysage, notice visuelle",
        ],
      },
      {
        title: "3. Le texte informatif / explicatif",
        illustrationGenreId: "informatif",
        illustrationAlt: "Page d’encyclopédie Histoire naturelle",
        body: [
          "**Intention** : **informer** ou **expliquer**.",
          "Le texte **informatif / explicatif** donne des informations ou fait comprendre un phénomène, une notion, un fonctionnement.",
          "Il répond souvent à la question « **pourquoi ?** » ou « **comment ?** ».",
        ],
        bullets: [
          "**Indices** : parce que, en effet, c’est-à-dire, par exemple…",
          "Vocabulaire **précis**, phrases **claires**",
          "**Exemples** : article documentaire, fiche scientifique, encyclopédie",
        ],
      },
      {
        title: "4. Le texte argumentatif",
        illustrationGenreId: "argumentatif",
        illustrationAlt: "Page de journal d’opinion sur la tolérance",
        body: [
          "**Intention** : **convaincre** ou **défendre une opinion**.",
          "Le texte **argumentatif** cherche à **persuader** le lecteur d’une position.",
          "Il avance une **thèse**, des **arguments**, parfois des exemples ou des contre-arguments.",
        ],
        bullets: [
          "**Indices** : à mon avis, donc, car, or, cependant…",
          "**But** : persuader, non seulement informer",
          "**Exemples** : éditorial, lettre d’opinion, débat écrit",
        ],
      },
      {
        title: "5. Le texte injonctif",
        illustrationGenreId: "injonctif",
        illustrationAlt: "Couverture de livre de cuisine",
        body: [
          "**Intention** : **donner des consignes**.",
          "Le texte **injonctif** donne des **ordres**, des **consignes** ou des conseils pour faire agir.",
          "On y rencontre l’**impératif**, l’**infinitif** d’instruction, ou des formules du type « il faut ».",
        ],
        bullets: [
          "**Indices** : faites, mélangez, il faut, attention, ne pas…",
          "**But** : faire faire quelque chose",
          "**Exemples** : recette, règlement, notice, consigne d’exercice",
        ],
      },
      {
        title: "6. Le texte poétique",
        illustrationGenreId: "poetique",
        illustrationAlt: "Couverture de recueil de poèmes",
        body: [
          "**Intention** : **jouer avec la langue** et **exprimer des émotions**.",
          "Le texte **poétique** soigne le **rythme**, les **sons** et les **images** pour faire ressentir plutôt que seulement informer.",
        ],
        bullets: [
          "**Indices** : vers, rimes, refrains, métaphores, répétitions…",
          "Peu de « histoire » stricte : l’**effet** sur le lecteur compte",
          "**Exemples** : poème, chanson, calligramme",
        ],
      },
      {
        title: "7. Le texte dialogué",
        illustrationGenreId: "dialogue",
        illustrationAlt: "Affiche de pièce de théâtre Tartuffe",
        body: [
          "**Intention** : **faire parler** des personnes ou des personnages.",
          "Le texte **dialogué** présente des **échanges** : répliques, questions et réponses, parfois des didascalies.",
        ],
        bullets: [
          "**Indices** : tirets, guillemets, noms des locuteurs, « dit-il »…",
          "On entend **plusieurs voix**, pas un seul narrateur continu",
          "**Exemples** : scène de théâtre, interview, dialogue de roman",
        ],
      },
      {
        title: "En quelques mots",
        body: [
          "Pour identifier le genre, demande-toi d’abord : que veut faire l’auteur ?",
          "Cherche ensuite les **indices de langue** (temps verbaux, connecteurs, ponctuation) et le type de document.",
        ],
        bullets: [
          "1. **Raconter** ? → **narratif**",
          "2. **Décrire** ? → **descriptif**",
          "3. **Informer** ou **expliquer** ? → **informatif / explicatif**",
          "4. **Convaincre** ou **défendre une opinion** ? → **argumentatif**",
          "5. **Donner des consignes** ? → **injonctif**",
          "6. **Jouer avec la langue** / émotions ? → **poétique**",
          "7. **Faire parler** des personnes ? → **dialogué**",
        ],
      },
    ],
  },
  {
    id: "auteur-narrateur-personnages",
    title: "Auteur, narrateur et personnages",
    summary:
      "Distinguer l’auteur, le narrateur (interne / externe) et les personnages — principal et secondaires.",
    classeKeys: ["9"],
    sections: [
      {
        title: "Objectif d’apprentissage",
        body: [
          "À la fin du cours, l’élève doit pouvoir **distinguer l’auteur, le narrateur et les personnages**, et reconnaître un **narrateur interne** ou **externe**.",
        ],
      },
      {
        title: "1. L’auteur",
        body: [
          "L’**auteur** est la **personne réelle qui écrit le texte**.",
          "Son nom se trouve souvent sur la couverture du livre ou au début du texte.",
        ],
        bullets: [
          "**Exemple** : Victor Hugo est l’auteur de *Les Misérables*.",
          "**À retenir** : **Auteur = personne réelle qui écrit.**",
        ],
      },
      {
        title: "2. Le narrateur",
        body: [
          "Le **narrateur** est la **voix qui raconte l’histoire**.",
          "Il ne faut pas le confondre avec l’auteur. L’auteur invente ou choisit le narrateur.",
        ],
        quote: "Je suis entré dans la maison et j’ai entendu un bruit.",
        bullets: [
          "Le mot **« je »** désigne ici le **narrateur**.",
          "Cela ne veut pas forcément dire que l’auteur raconte sa propre vie.",
          "**À retenir** : **Narrateur = voix qui raconte l’histoire.**",
        ],
      },
      {
        title: "3. Le narrateur interne",
        body: [
          "Le narrateur est **un personnage de l’histoire**.",
          "Il utilise souvent : **je**, **me**, **mon**, **nous**.",
        ],
        quote: "Je marche dans la forêt. J’entends soudain un bruit derrière moi.",
        bullets: [
          "Le narrateur **participe** à l’histoire.",
          "**À retenir** : **Narrateur interne = il raconte l’histoire et il en fait partie.**",
        ],
      },
      {
        title: "4. Le narrateur externe",
        body: [
          "Le narrateur **ne participe pas** à l’histoire.",
          "Il raconte ce que font les personnages. Il utilise souvent : **il**, **elle**, **ils**, **elles**.",
        ],
        quote: "Lina marche dans la forêt. Elle entend soudain un bruit derrière elle.",
        bullets: [
          "Le narrateur raconte l’histoire de Lina, mais **il n’est pas un personnage**.",
          "**À retenir** : **Narrateur externe = il raconte l’histoire sans en faire partie.**",
        ],
      },
      {
        title: "5. Les personnages",
        body: [
          "Les **personnages** sont les personnes, animaux ou êtres imaginaires qui participent à l’histoire.",
          "Ils **parlent**, **agissent**, **pensent** et **vivent** les événements.",
        ],
        quote: "Tom entre dans la classe. Il rejoint son ami Malik.",
        bullets: ["**Tom** et **Malik** sont des personnages."],
      },
      {
        title: "6. Le personnage principal",
        body: [
          "Le **personnage principal** est celui qui occupe la place la plus importante dans l’histoire.",
          "On suit souvent ses **actions**, ses **problèmes**, ses **émotions**, ses **aventures**.",
        ],
        bullets: [
          "**Exemple** : dans une histoire sur les aventures de Léa, Léa est probablement le personnage principal.",
          "**À retenir** : **Personnage principal = personnage au centre de l’histoire.**",
        ],
      },
      {
        title: "7. Les personnages secondaires",
        body: [
          "Les **personnages secondaires** ont une place moins importante.",
          "Ils peuvent **aider** le personnage principal, lui **créer des problèmes**, être ses **amis** ou **adversaires**, et **faire avancer** l’histoire.",
        ],
        bullets: [
          "**À retenir** : **Personnages secondaires = moins importants, mais utiles à l’histoire.**",
        ],
      },
      {
        title: "8. Ne pas confondre auteur et narrateur",
        body: [
          "C’est une distinction très importante.",
          "Un roman est écrit par **Sophie Martin**. Le texte commence ainsi :",
        ],
        quote: "Je m’appelle Lucas et j’ai quatorze ans.",
        bullets: [
          "**Auteur** : Sophie Martin (personne réelle).",
          "**Narrateur** : Lucas (voix qui raconte).",
          "**Personnage** : Lucas (vit l’histoire).",
          "**Règle** : **L’auteur écrit. Le narrateur raconte. Les personnages vivent l’histoire.**",
        ],
      },
      {
        title: "9. Comment les reconnaître ?",
        body: ["Quand tu lis un texte, pose-toi trois questions."],
        bullets: [
          "1. Qui a **écrit** le texte ? → **L’auteur**",
          "2. Qui **raconte** l’histoire ? → **Le narrateur**",
          "3. Qui **agit** dans l’histoire ? → **Les personnages**",
        ],
      },
      {
        title: "10. Exemple complet",
        body: ["Lis ce texte :"],
        quote:
          "Je cours vers l’arrêt de bus. Mon frère Paul m’attend déjà. Il me fait signe d’aller plus vite.",
        bullets: [
          "Le texte utilise **« je »** → **narrateur interne** (personnage de l’histoire).",
          "**Personnages** : le narrateur et **Paul**.",
          "**Auteur** : on ne peut pas le savoir avec cet extrait seul.",
        ],
      },
      {
        title: "En quelques mots",
        body: [
          "**La phrase à retenir** : **L’auteur écrit, le narrateur raconte et les personnages vivent l’histoire.**",
        ],
        bullets: [
          "**Auteur** → personne réelle qui écrit le texte.",
          "**Narrateur** → voix qui raconte l’histoire.",
          "**Narrateur interne** → participe à l’histoire (souvent « je »).",
          "**Narrateur externe** → ne participe pas (souvent « il » / « elle »).",
          "**Personnage principal** → au centre de l’histoire.",
          "**Personnages secondaires** → rôle moins important.",
        ],
      },
    ],
  },
  {
    id: "situation-enonciation",
    title: "La situation d’énonciation",
    summary:
      "Repérer qui parle, à qui, où et quand — énonciateur, destinataire, lieu, moment et indices.",
    classeKeys: ["9"],
    sections: [
      {
        title: "Objectif d’apprentissage",
        body: [
          "À la fin du cours, l’élève doit pouvoir **reconnaître une situation d’énonciation** : qui parle, à qui, où et quand.",
        ],
      },
      {
        title: "1. Qu’est-ce que la situation d’énonciation ?",
        body: [
          "La **situation d’énonciation** correspond au **contexte** dans lequel un message est produit.",
          "Pour la comprendre, on se pose quatre questions :",
        ],
        bullets: ["**Qui parle ? À qui ? Où ? Quand ?**"],
        schemaImage: "textes/schemas/situation-enonciation.png",
        schemaAlt: "Schéma de la situation d’énonciation : énonciateur, destinataire, lieu, moment et message",
      },
      {
        title: "2. L’énonciateur",
        body: [
          "L’**énonciateur** est la personne qui **parle** ou qui **écrit**.",
        ],
        quote: "Je rentre à la maison.",
        bullets: [
          "**Je** désigne l’énonciateur.",
          "**À retenir** : **énonciateur = celui qui parle ou écrit.**",
        ],
      },
      {
        title: "3. Le destinataire",
        body: [
          "Le **destinataire** est la personne qui **reçoit** le message.",
        ],
        quote: "Tu peux venir demain ?",
        bullets: [
          "**Tu** désigne le destinataire.",
          "**À retenir** : **destinataire = celui à qui le message est adressé.**",
        ],
      },
      {
        title: "4. Le lieu et le moment",
        body: [
          "Le **lieu** indique **où** le message est produit. Exemples : **ici**, **là-bas**, **chez moi**.",
          "Le **moment** indique **quand** le message est produit. Exemples : **aujourd’hui**, **hier**, **demain**, **maintenant**.",
          "Dans la phrase ci-dessous, pour comprendre **ici** et **demain**, il faut connaître la situation.",
        ],
        quote: "Je te retrouve ici demain.",
      },
      {
        title: "5. Les indices d’énonciation",
        body: [
          "Les **indices d’énonciation** nous aident à comprendre la situation.",
        ],
        table: {
          headers: ["Type", "Exemples"],
          rows: [
            ["Personne", "je, tu, nous, vous"],
            ["Lieu", "ici, là, là-bas"],
            ["Temps", "aujourd’hui, hier, demain, maintenant"],
          ],
        },
      },
      {
        title: "6. Exemple",
        body: ["Lis ce message :"],
        quote: "Salut Lina, je t’attends ici à 16 h. À tout à l’heure ! — Noah",
        bullets: [
          "**Qui parle ?** Noah.",
          "**À qui ?** Lina.",
          "**Où ?** À l’endroit désigné par « ici ».",
          "**Quand ?** Le jour du message, avant 16 h.",
        ],
      },
      {
        title: "En quelques mots",
        body: [
          "**Phrase à retenir** : **la situation d’énonciation est le contexte dans lequel un message est produit.**",
        ],
        bullets: [
          "**Qui parle ?** → l’énonciateur",
          "**À qui ?** → le destinataire",
          "**Où ?** → le lieu",
          "**Quand ?** → le moment",
        ],
      },
    ],
  },
  {
    id: "enonce-ancre",
    title: "L’énoncé ancré dans la situation d’énonciation",
    summary:
      "Reconnaître un énoncé ancré grâce aux indices de personne, de temps et de lieu.",
    classeKeys: ["9"],
    sections: [
      {
        title: "Objectif d’apprentissage",
        body: [
          "À la fin du cours, l’élève doit pouvoir **reconnaître un énoncé ancré** et repérer ses **indices** (personne, temps, lieu).",
        ],
      },
      {
        title: "1. Qu’est-ce qu’un énoncé ancré ?",
        body: [
          "Un **énoncé est ancré** lorsque l’**énonciateur** et le **destinataire** partagent la **même situation d’énonciation**.",
          "Il **dépend** alors de cette situation : pour le comprendre, on doit souvent savoir **qui parle**, **à qui**, **où** et **quand**.",
          "C’est le cas des **lettres** et des **dialogues** (conversation courante, téléphone, etc.).",
        ],
      },
      {
        title: "2. Les indices de l’énoncé ancré",
        body: [
          "Certains mots permettent de reconnaître un **énoncé ancré**.",
        ],
        table: {
          headers: ["Type", "Exemples", "Question"],
          rows: [
            ["**Personne**", "je, tu, nous, vous", "Qui ?"],
            ["**Temps**", "aujourd’hui, hier, demain, maintenant", "Quand ?"],
            ["**Lieu**", "ici, là, là-bas", "Où ?"],
          ],
        },
      },
      {
        title: "3. Les personnes",
        body: [
          "**Je / nous** désignent souvent celui qui parle : **l’énonciateur**.",
          "**Tu / vous** désignent souvent celui à qui on parle : **le destinataire**.",
        ],
        quote: "Je vous appelle ce soir.",
        bullets: [
          "**Je** → l’énonciateur.",
          "**Vous** → le destinataire.",
        ],
      },
      {
        title: "4. L’emploi du temps de référence : l’indicatif présent",
        body: [
          "Dans un **énoncé ancré**, le **temps de référence** est l’**indicatif présent**.",
          "Les autres temps se situent **par rapport au moment** où l’on parle ou écrit.",
        ],
        bullets: [
          "**Présent** → au moment de l’énonciation (*Je t’attends.*)",
          "**Passé composé** → **avant** ce moment (*J’ai mangé.*)",
          "**Futur** → **après** ce moment (*Je viendrai demain.*)",
        ],
      },
      {
        title: "5. Comment reconnaître un énoncé ancré ?",
        body: [
          "Pose-toi quatre questions : **Qui parle ? À qui ? Où ? Quand ?**",
          "Puis cherche des indices comme :",
        ],
        bullets: [
          "**je – tu – nous – vous – ici – aujourd’hui – demain – maintenant**",
        ],
      },
      {
        title: "6. Exemple complet",
        body: ["Lis ce message :"],
        quote: "Salut Lina, je t’attends ici aujourd’hui à 16 h.",
        bullets: [
          "**Énonciateur** → la personne qui dit « je ».",
          "**Destinataire** → Lina.",
          "**Lieu** → « ici ».",
          "**Moment** → « aujourd’hui à 16 h ».",
          "Cet énoncé est **ancré**, car on a besoin de connaître la situation pour bien le comprendre.",
        ],
      },
      {
        title: "En quelques mots",
        body: [
          "**À retenir** : **Un énoncé ancré dépend de qui parle, à qui, où et quand.**",
          "Un **énoncé ancré** est lié à la situation dans laquelle il est produit.",
        ],
        bullets: [
          "Indices de **personne** : je, tu, nous, vous",
          "Indices de **temps** : aujourd’hui, hier, demain",
          "Indices de **lieu** : ici, là, là-bas",
        ],
      },
    ],
  },
  {
    id: "registres-de-langue",
    title: "Les registres de langue",
    summary:
      "Distinguer les registres familier, courant et soutenu, et choisir selon la situation.",
    classeKeys: ["9"],
    sections: [
      {
        title: "Objectif d’apprentissage",
        body: [
          "À la fin du cours, l’élève doit pouvoir **reconnaître** les registres **familier**, **courant** et **soutenu**, et **choisir** le registre adapté à la situation.",
        ],
      },
      {
        title: "Qu’est-ce qu’un registre de langue ?",
        body: [
          "Un **registre de langue** est une façon de parler ou d’écrire selon la **situation**, la **personne** à qui l’on s’adresse et le **contexte**.",
        ],
      },
      {
        title: "1. Pourquoi existe-t-il plusieurs registres ?",
        body: [
          "On ne parle pas de la même façon **à un ami**, **à un enseignant**, ou **dans une lettre officielle**.",
          "Le choix des mots et la manière de construire les phrases changent selon la situation.",
          "Il existe **trois registres principaux** :",
        ],
        bullets: ["**familier – courant – soutenu**"],
      },
      {
        title: "2. Le registre familier",
        body: [
          "Le registre familier est surtout utilisé **entre proches** : amis, famille, camarades.",
          "Il est fréquent dans les conversations détendues.",
        ],
        quote: "J’ai pas compris. / T’as vu ce film ? / C’est trop bien !",
        bullets: ["**À retenir** : **Familier = situation détendue, entre proches.**"],
      },
      {
        title: "3. Le registre courant",
        body: [
          "Le registre courant est utilisé dans la **vie quotidienne**.",
          "La langue est **correcte**, **simple** et facile à comprendre.",
        ],
        quote: "Je n’ai pas compris. / As-tu vu ce film ? / Ce film est très bien.",
        bullets: [
          "**À retenir** : **Courant = langue simple et correcte, adaptée à beaucoup de situations.**",
        ],
      },
      {
        title: "4. Le registre soutenu",
        body: [
          "Le registre soutenu est utilisé dans des situations **formelles** ou dans certains textes écrits.",
          "Le vocabulaire est plus **recherché** et les phrases sont souvent plus construites.",
        ],
        quote:
          "Je n’ai pas saisi le sens de cette explication. / Auriez-vous l’amabilité de répéter ?",
        bullets: ["**À retenir** : **Soutenu = langue soignée et recherchée.**"],
      },
      {
        title: "5. Comparaison",
        body: ["Même idée, trois registres :"],
        table: {
          headers: ["Situation", "Familier", "Courant", "Soutenu"],
          rows: [
            [
              "Demander de répéter",
              "Hein ? Tu peux redire ?",
              "Peux-tu répéter ?",
              "Pourriez-vous répéter, s’il vous plaît ?",
            ],
            [
              "Dire qu’on est fatigué",
              "Je suis crevé.",
              "Je suis fatigué.",
              "Je suis épuisé.",
            ],
            [
              "Parler d’un bon film",
              "Ce film est trop bien !",
              "Ce film est très bien.",
              "Ce film est remarquable.",
            ],
          ],
        },
      },
      {
        title: "6. Comment choisir le bon registre ?",
        body: ["Pose-toi trois questions :"],
        bullets: [
          "1. **À qui** est-ce que je m’adresse ?",
          "2. Dans quelle **situation** suis-je ?",
          "3. Est-ce une situation **détendue** ou **formelle** ?",
          "Avec un **ami** → souvent **familier**.",
          "Avec un **enseignant** → généralement **courant**.",
          "Dans une **lettre officielle** → **courant** ou **soutenu**.",
        ],
      },
      {
        title: "7. Important",
        body: [
          "Un registre **n’est pas meilleur** qu’un autre.",
          "Il faut surtout choisir le registre **adapté à la situation**.",
          "Dire *« Salut, ça va ? »* à un ami est parfaitement adapté. Dans une lettre officielle, cette expression serait moins appropriée.",
        ],
      },
      {
        title: "En quelques mots",
        body: [
          "**À retenir** : **Je choisis mon registre de langue selon la personne à qui je parle et la situation.**",
        ],
        bullets: [
          "**Familier** → entre proches, situation détendue.",
          "**Courant** → langue simple et correcte, vie quotidienne.",
          "**Soutenu** → langue recherchée, situations formelles.",
        ],
      },
    ],
  },
  {
    id: "le-roman",
    title: "Le roman",
    summary:
      "Repérer l’incipit, les façons de commencer et de clore un roman, et le rôle du point de vue.",
    classeKeys: ["9"],
    sections: [
      {
        title: "Objectif d’apprentissage",
        body: [
          "À la fin du cours, l’élève doit pouvoir **expliquer** ce qu’est un **incipit**, **reconnaître** comment un roman **commence** et **se termine**, et **relier** le **point de vue** au récit.",
        ],
      },
      {
        title: "1. Qu’est-ce qu’un roman ?",
        body: [
          "Un **roman** est un **long récit inventé**. Il raconte une histoire avec des **personnages**, des **événements** et un **parcours**.",
          "Dans ce cours, on regarde surtout **le début** et **la fin** du roman.",
        ],
      },
      {
        title: "2. L’incipit : le début du roman",
        body: [
          "Le début d’un roman s’appelle l’**incipit** (mot latin qui signifie « cela commence »).",
          "L’incipit sert à deux choses :",
        ],
        bullets: [
          "permettre au lecteur d’**entrer** dans l’histoire ;",
          "donner **envie** de continuer la lecture.",
        ],
      },
      {
        title: "3. Ce que mettent en place les premières pages",
        body: [
          "Dès les premières pages, le roman présente souvent les **éléments principaux** de l’histoire :",
        ],
        bullets: [
          "les **personnages** ;",
          "le **lieu** ;",
          "l’**époque** (le moment) ;",
          "les **événements** qui vont arriver.",
        ],
      },
      {
        title: "4. Le thème dès le début",
        body: [
          "Le **thème** du roman apparaît souvent dès l’incipit.",
          "**Exemple** : si un roman commence par le regard d’un chien sur les humains, le thème peut être la **relation entre les humains et les animaux**.",
        ],
        bullets: ["**À retenir** : **Incipit = début du roman qui attire le lecteur et pose l’histoire.**"],
      },
      {
        title: "5. Le choix du point de vue",
        body: [
          "Le narrateur choisit un **point de vue** pour raconter : c’est le « regard » à travers lequel on voit l’histoire.",
          "Si l’histoire est vue **par les yeux d’un personnage**, le lecteur partage ses **sentiments**, ses **émotions** et ses **pensées**.",
        ],
        bullets: [
          "**Exemple** : raconter par le regard d’un chien → on découvre le monde comme le chien le ressent.",
          "**À retenir** : **Point de vue = regard choisi pour raconter l’histoire.**",
        ],
      },
      {
        title: "6. Deux façons de commencer un roman",
        body: ["Le narrateur peut commencer de **deux manières principales**."],
      },
      {
        title: "6a. Présenter une situation initiale",
        body: [
          "Le narrateur commence par la **présentation d’une situation initiale**.",
          "Avant que l’histoire ne démarre vraiment, le lecteur reçoit des informations sur :",
        ],
        bullets: [
          "les **personnages** ;",
          "le **contexte spatio-temporel** (**où** et **quand**) ;",
          "la **situation** de départ.",
        ],
      },
      {
        title: "6b. Plonger directement dans l’action",
        body: [
          "Le narrateur peut aussi **plonger** le lecteur dans l’**action**.",
          "Le roman commence alors par un **dialogue** ou par un **événement**.",
          "Les informations nécessaires à la compréhension arrivent **ensuite**.",
        ],
        bullets: [
          "**À retenir** : **Début = situation initiale *ou* plongée dans l’action.**",
        ],
      },
      {
        title: "7. La clôture du roman",
        body: [
          "La **clôture** est la façon dont le roman **se termine**.",
          "Souvent, le narrateur présente un **dénouement** : c’est l’**action finale** de l’intrigue.",
          "Le dénouement peut être suivi d’une **situation finale**, présentée comme **définitive**.",
        ],
        bullets: [
          "**Dénouement** → dernière action importante de l’histoire.",
          "**Situation finale** → état des personnages après cette action.",
        ],
      },
      {
        title: "8. Autres façons de finir",
        body: ["Un roman peut aussi se terminer autrement :"],
        bullets: [
          "par un **dialogue** ;",
          "par une **réplique** d’un personnage ;",
          "par un **commentaire personnel** du narrateur.",
        ],
      },
      {
        title: "9. Le roman d’apprentissage",
        body: [
          "Dans un **roman d’apprentissage**, le dénouement correspond souvent à la **fin du parcours du héros**.",
          "En comparant le **début** et la **fin**, le lecteur mesure les **progrès** du personnage : ce qu’il a appris, comment il a changé.",
        ],
        quote:
          "Aujourd’hui, on le sait, on peut attendre vingt bonnes minutes devant n’importe quel pneu. Le Chien a réussi à éduquer ses maîtres…",
        bullets: [
          "**Exemple** : la fin souligne un **changement** par rapport au début.",
          "**À retenir** : **Comparer début et fin → mesurer le parcours du héros.**",
        ],
      },
      {
        title: "En quelques mots",
        body: [
          "**La phrase à retenir** : **Un roman commence par un incipit et se termine par une clôture ; le point de vue guide le regard du lecteur.**",
        ],
        bullets: [
          "**Incipit** → début du roman (entrer dans l’histoire + envie de lire).",
          "**Début** → situation initiale *ou* plongée dans l’action (dialogue / événement).",
          "**Point de vue** → regard choisi pour raconter.",
          "**Dénouement** → action finale de l’intrigue.",
          "**Situation finale** → état définitif après le dénouement.",
          "**Roman d’apprentissage** → fin = fin du parcours du héros.",
        ],
      },
    ],
  },
];

export function getTextesLesson(lessonId: string): TextesLesson | undefined {
  return TEXTES_LESSONS.find((l) => l.id === lessonId);
}

export function listTextesLessons(classeKey?: string): readonly TextesLesson[] {
  if (!classeKey) return TEXTES_LESSONS;
  return TEXTES_LESSONS.filter((lesson) => {
    if (!lesson.classeKeys || lesson.classeKeys.length === 0) return true;
    return lesson.classeKeys.includes(classeKey);
  });
}
