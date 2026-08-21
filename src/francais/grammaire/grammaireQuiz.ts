/**
 * Exercices Grammaire — QCM un item à la fois.
 * Réutilise le modèle Textes (mêmes types / grading).
 */

import type { TextesQuiz, TextesQuizItem } from "../textes/genresRecognitionQuiz";
import { gradeTextesRecognition } from "../textes/genresRecognitionQuiz";
import {
  getAnalyzeQuiz,
  listAnalyzeQuizzes,
  type AnalyzeQuiz,
} from "./activePassiveAnalyze";
import {
  getSortMatchQuiz,
  listSortMatchQuizzes,
  type SortMatchQuiz,
} from "./sortMatchExercises";
import {
  getWordClassTagQuiz,
  listWordClassTagQuizzes,
  type WordClassTagQuiz,
} from "./wordClassTagExercise";

export type { TextesQuiz as GrammaireQuiz, TextesQuizItem as GrammaireQuizItem };
export { gradeTextesRecognition as gradeGrammaireQuiz };

/** Exercice 9ème — Types et formes de phrases. */
export const TYPES_FORMES_PHRASES_QUIZ: TextesQuiz = {
  id: "types-et-formes",
  lessonId: "types-formes-phrases",
  title: "Exercice : types et formes de phrases",
  intro: "Indique le type et la ou les formes de chaque phrase.",
  items: [
    {
      id: "tfp-a",
      prompt: "Quel est le type et la ou les formes ?",
      excerpt: "Tu viens avec nous ?",
      choices: [
        { id: "ok", label: "Interrogative, affirmative" },
        { id: "decl", label: "Déclarative, affirmative" },
        { id: "excl", label: "Exclamative, affirmative" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "tfp-b",
      prompt: "Quel est le type et la ou les formes ?",
      excerpt: "Ne touchez pas à cette porte !",
      choices: [
        { id: "ok", label: "Impérative, négative" },
        { id: "excl", label: "Exclamative, négative" },
        { id: "decl", label: "Déclarative, négative" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "tfp-c",
      prompt: "Quel est le type et la ou les formes ?",
      excerpt: "Le repas est préparé par Malik.",
      choices: [
        { id: "ok", label: "Déclarative, affirmative, passive" },
        { id: "active", label: "Déclarative, affirmative, active" },
        { id: "emph", label: "Déclarative, affirmative, emphatique" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "tfp-d",
      prompt: "Quel est le type et la ou les formes ?",
      excerpt: "Quelle incroyable histoire !",
      choices: [
        { id: "ok", label: "Exclamative, affirmative" },
        { id: "inter", label: "Interrogative, affirmative" },
        { id: "imp", label: "Impérative, affirmative" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "tfp-e",
      prompt: "Quel est le type et la ou les formes ?",
      excerpt: "C’est cette chanson que je préfère.",
      choices: [
        { id: "ok", label: "Déclarative, affirmative, emphatique" },
        { id: "pass", label: "Déclarative, affirmative, passive" },
        { id: "neutre", label: "Déclarative, affirmative seulement" },
      ],
      correctChoiceId: "ok",
    },
  ],
};

/** Exercice 9ème — Déclarative → interrogative. */
export const TYPES_DECL_INTERRO_TRANSFORM_QUIZ: TextesQuiz = {
  id: "transformer-declarative-interrogative",
  lessonId: "types-formes-phrases",
  title: "Transformer Déclarative → interrogative",
  intro:
    "Choisis la bonne phrase interrogative. On passe d’une information à une question.",
  items: [
    {
      id: "tdi-a",
      prompt: "Quelle est la bonne phrase interrogative ?",
      excerpt: "Tu viens demain.",
      choices: [
        { id: "ok", label: "Est-ce que tu viens demain ?" },
        { id: "ko1", label: "Viens demain !" },
        { id: "ko2", label: "Tu ne viens pas demain." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "tdi-b",
      prompt: "Quelle est la bonne phrase interrogative ?",
      excerpt: "Léa aime ce film.",
      choices: [
        { id: "ok", label: "Léa aime-t-elle ce film ?" },
        { id: "ko1", label: "Aime ce film !" },
        { id: "ko2", label: "Léa n’aime pas ce film." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "tdi-c",
      prompt: "Quelle est la bonne phrase interrogative ?",
      excerpt: "Le bus arrive à huit heures.",
      choices: [
        { id: "ok", label: "Le bus arrive-t-il à huit heures ?" },
        { id: "ko1", label: "Arrive à huit heures !" },
        { id: "ko2", label: "Quel bus à huit heures !" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "tdi-d",
      prompt: "Quelle est la bonne phrase interrogative ?",
      excerpt: "Vous avez fini vos devoirs.",
      choices: [
        { id: "ok", label: "Avez-vous fini vos devoirs ?" },
        { id: "ko1", label: "Finissez vos devoirs !" },
        { id: "ko2", label: "Vous n’avez pas fini vos devoirs." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "tdi-e",
      prompt: "Quelle est la bonne phrase interrogative ?",
      excerpt: "Noah part en vacances.",
      choices: [
        { id: "ok", label: "Est-ce que Noah part en vacances ?" },
        { id: "ko1", label: "Pars en vacances !" },
        { id: "ko2", label: "Noah part en vacances !" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "tdi-f",
      prompt: "Quelle est la bonne phrase interrogative ?",
      excerpt: "Ils jouent au foot.",
      choices: [
        { id: "ok", label: "Jouent-ils au foot ?" },
        { id: "ko1", label: "Jouez au foot !" },
        { id: "ko2", label: "Ils ne jouent pas au foot." },
      ],
      correctChoiceId: "ok",
    },
  ],
};

/** Exercice 9ème — Déclarative → impérative. */
export const TYPES_DECL_IMPER_TRANSFORM_QUIZ: TextesQuiz = {
  id: "transformer-declarative-imperative",
  lessonId: "types-formes-phrases",
  title: "Transformer Déclarative → impérative",
  intro:
    "Choisis la bonne phrase impérative. On passe d’une information à un ordre ou un conseil.",
  items: [
    {
      id: "tdm-a",
      prompt: "Quelle est la bonne phrase impérative ?",
      excerpt: "Tu fermes la porte.",
      choices: [
        { id: "ok", label: "Ferme la porte !" },
        { id: "ko1", label: "Est-ce que tu fermes la porte ?" },
        { id: "ko2", label: "Tu ne fermes pas la porte." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "tdm-b",
      prompt: "Quelle est la bonne phrase impérative ?",
      excerpt: "Vous écoutez attentivement.",
      choices: [
        { id: "ok", label: "Écoutez attentivement !" },
        { id: "ko1", label: "Écoutez-vous attentivement ?" },
        { id: "ko2", label: "Vous n’écoutez pas attentivement." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "tdm-c",
      prompt: "Quelle est la bonne phrase impérative ?",
      excerpt: "Tu ranges ta chambre.",
      choices: [
        { id: "ok", label: "Range ta chambre !" },
        { id: "ko1", label: "Ranges-tu ta chambre ?" },
        { id: "ko2", label: "Quelle chambre !" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "tdm-d",
      prompt: "Quelle est la bonne phrase impérative ?",
      excerpt: "Nous partons maintenant.",
      choices: [
        { id: "ok", label: "Partons maintenant !" },
        { id: "ko1", label: "Partons-nous maintenant ?" },
        { id: "ko2", label: "Nous ne partons pas maintenant." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "tdm-e",
      prompt: "Quelle est la bonne phrase impérative ?",
      excerpt: "Tu prends ton cartable.",
      choices: [
        { id: "ok", label: "Prends ton cartable !" },
        { id: "ko1", label: "Est-ce que tu prends ton cartable ?" },
        { id: "ko2", label: "Tu prends ton cartable ?" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "tdm-f",
      prompt: "Quelle est la bonne phrase impérative ?",
      excerpt: "Vous ouvrez le livre.",
      choices: [
        { id: "ok", label: "Ouvrez le livre !" },
        { id: "ko1", label: "Ouvrez-vous le livre ?" },
        { id: "ko2", label: "Vous n’ouvrez pas le livre." },
      ],
      correctChoiceId: "ok",
    },
  ],
};

/** Exercice 9ème — Affirmative → négative. */
export const FORMES_AFF_NEG_TRANSFORM_QUIZ: TextesQuiz = {
  id: "transformer-affirmative-negative",
  lessonId: "types-formes-phrases",
  title: "Transformer Affirmative → négative",
  intro:
    "Choisis la bonne phrase négative. On nie l’information (souvent avec ne… pas).",
  items: [
    {
      id: "fan-a",
      prompt: "Quelle est la bonne phrase négative ?",
      excerpt: "Lina vient demain.",
      choices: [
        { id: "ok", label: "Lina ne vient pas demain." },
        { id: "ko1", label: "Est-ce que Lina vient demain ?" },
        { id: "ko2", label: "Viens demain !" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "fan-b",
      prompt: "Quelle est la bonne phrase négative ?",
      excerpt: "Ils ont compris la consigne.",
      choices: [
        { id: "ok", label: "Ils n’ont pas compris la consigne." },
        { id: "ko1", label: "Ont-ils compris la consigne ?" },
        { id: "ko2", label: "Comprenez la consigne !" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "fan-c",
      prompt: "Quelle est la bonne phrase négative ?",
      excerpt: "Je mange encore des bonbons.",
      choices: [
        { id: "ok", label: "Je ne mange plus de bonbons." },
        { id: "ko1", label: "Je mange des bonbons ?" },
        { id: "ko2", label: "Mange des bonbons !" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "fan-d",
      prompt: "Quelle est la bonne phrase négative ?",
      excerpt: "Sara a vu quelque chose.",
      choices: [
        { id: "ok", label: "Sara n’a rien vu." },
        { id: "ko1", label: "Sara a-t-elle vu quelque chose ?" },
        { id: "ko2", label: "Sara a vu quelque chose !" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "fan-e",
      prompt: "Quelle est la bonne phrase négative ?",
      excerpt: "Tu parles toujours pendant le film.",
      choices: [
        { id: "ok", label: "Tu ne parles jamais pendant le film." },
        { id: "ko1", label: "Parles-tu pendant le film ?" },
        { id: "ko2", label: "Parle pendant le film !" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "fan-f",
      prompt: "Quelle est la bonne phrase négative ?",
      excerpt: "Le train part à l’heure.",
      choices: [
        { id: "ok", label: "Le train ne part pas à l’heure." },
        { id: "ko1", label: "Le train part-il à l’heure ?" },
        { id: "ko2", label: "Pars à l’heure !" },
      ],
      correctChoiceId: "ok",
    },
  ],
};

/** Exercice 9ème — Neutre → emphatique. */
export const FORMES_NEUTRE_EMPH_TRANSFORM_QUIZ: TextesQuiz = {
  id: "transformer-neutre-emphatique",
  lessonId: "types-formes-phrases",
  title: "Transformer Neutre → emphatique",
  intro:
    "Choisis la bonne phrase emphatique. On met un élément en valeur (souvent avec c’est… que / c’est… qui).",
  items: [
    {
      id: "fne-a",
      prompt: "Quelle est la bonne phrase emphatique ?",
      excerpt: "J’aime ce livre.",
      choices: [
        { id: "ok", label: "C’est ce livre que j’aime." },
        { id: "ko1", label: "Est-ce que j’aime ce livre ?" },
        { id: "ko2", label: "J’aime ce livre !" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "fne-b",
      prompt: "Quelle est la bonne phrase emphatique ?",
      excerpt: "Paul a gagné.",
      choices: [
        { id: "ok", label: "C’est Paul qui a gagné." },
        { id: "ko1", label: "Paul a-t-il gagné ?" },
        { id: "ko2", label: "Paul n’a pas gagné." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "fne-c",
      prompt: "Quelle est la bonne phrase emphatique ?",
      excerpt: "Je préfère cette chanson.",
      choices: [
        { id: "ok", label: "C’est cette chanson que je préfère." },
        { id: "ko1", label: "Je préfère-t-elle cette chanson ?" },
        { id: "ko2", label: "Préfère cette chanson !" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "fne-d",
      prompt: "Quelle est la bonne phrase emphatique ?",
      excerpt: "Nous visitons le musée demain.",
      choices: [
        { id: "ok", label: "C’est demain que nous visitons le musée." },
        { id: "ko1", label: "Visitons-nous le musée demain ?" },
        { id: "ko2", label: "Nous ne visitons pas le musée demain." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "fne-e",
      prompt: "Quelle est la bonne phrase emphatique ?",
      excerpt: "Maya a écrit cette lettre.",
      choices: [
        { id: "ok", label: "C’est Maya qui a écrit cette lettre." },
        { id: "ko1", label: "Maya a écrit cette lettre ?" },
        { id: "ko2", label: "Écris cette lettre !" },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "fne-f",
      prompt: "Quelle est la bonne phrase emphatique ?",
      excerpt: "Ils cherchent la clé.",
      choices: [
        { id: "ok", label: "C’est la clé qu’ils cherchent." },
        { id: "ko1", label: "Cherchent-ils la clé ?" },
        { id: "ko2", label: "Ils ne cherchent pas la clé." },
      ],
      correctChoiceId: "ok",
    },
  ],
};

/** Exercice 9ème — Forme active / passive (reconnaissance). */
export const FORME_ACTIVE_PASSIVE_QUIZ: TextesQuiz = {
  id: "actif-et-passif",
  lessonId: "forme-active-passive",
  title: "Exercice : actif et passif",
  intro: "Indique si la phrase est active ou passive. Un item à la fois.",
  items: [
    {
      id: "ap-a",
      prompt: "Quelle est la forme de cette phrase ?",
      excerpt: "Le facteur distribue le courrier.",
      choices: [
        { id: "active", label: "Active" },
        { id: "passive", label: "Passive" },
      ],
      correctChoiceId: "active",
    },
    {
      id: "ap-b",
      prompt: "Quelle est la forme de cette phrase ?",
      excerpt: "La chanson est chantée par le chœur.",
      choices: [
        { id: "passive", label: "Passive" },
        { id: "active", label: "Active" },
      ],
      correctChoiceId: "passive",
    },
    {
      id: "ap-c",
      prompt: "Quelle est la forme de cette phrase ?",
      excerpt: "Les photos sont développées par le laboratoire.",
      choices: [
        { id: "passive", label: "Passive" },
        { id: "active", label: "Active" },
      ],
      correctChoiceId: "passive",
    },
    {
      id: "ap-d",
      prompt: "Quelle est la forme de cette phrase ?",
      excerpt: "Sara dessine un paysage.",
      choices: [
        { id: "active", label: "Active" },
        { id: "passive", label: "Passive" },
      ],
      correctChoiceId: "active",
    },
    {
      id: "ap-e",
      prompt: "Cette phrase est-elle passive ?",
      excerpt: "Noah est content.",
      choices: [
        { id: "non", label: "Non — « content » décrit un état" },
        { id: "oui", label: "Oui — être + participe passé" },
      ],
      correctChoiceId: "non",
    },
    {
      id: "ap-f",
      prompt: "Quelle est la forme de cette phrase ?",
      excerpt: "Le match est filmé par la télévision.",
      choices: [
        { id: "passive", label: "Passive" },
        { id: "active", label: "Active" },
      ],
      correctChoiceId: "passive",
    },
  ],
};

/** Exercice 9ème — Transformer actif → passif. */
export const FORME_ACTIVE_PASSIVE_TRANSFORM_QUIZ: TextesQuiz = {
  id: "transformer-actif-passif",
  lessonId: "forme-active-passive",
  title: "Transformer Actif → passif",
  intro:
    "Choisis la bonne phrase à la forme passive. Le CVD devient sujet ; le verbe devient être + participe passé.",
  items: [
    {
      id: "apt-a",
      prompt: "Quelle est la bonne forme passive ?",
      excerpt: "Le jardinier plante des fleurs.",
      choices: [
        { id: "ok", label: "Des fleurs sont plantées par le jardinier." },
        { id: "ko1", label: "Des fleurs est planté par le jardinier." },
        { id: "ko2", label: "Le jardinier est planté par des fleurs." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "apt-b",
      prompt: "Quelle est la bonne forme passive ?",
      excerpt: "Emma range sa chambre.",
      choices: [
        { id: "ok", label: "Sa chambre est rangée par Emma." },
        { id: "ko1", label: "Sa chambre est rangé par Emma." },
        { id: "ko2", label: "Emma est rangée par sa chambre." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "apt-c",
      prompt: "Quelle est la bonne forme passive ?",
      excerpt: "Les pompiers éteignent l’incendie.",
      choices: [
        { id: "ok", label: "L’incendie est éteint par les pompiers." },
        { id: "ko1", label: "L’incendie sont éteints par les pompiers." },
        { id: "ko2", label: "Les pompiers sont éteints par l’incendie." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "apt-d",
      prompt: "Quelle est la bonne forme passive ?",
      excerpt: "Le boulanger prépare le pain.",
      choices: [
        { id: "ok", label: "Le pain est préparé par le boulanger." },
        { id: "ko1", label: "Le pain prépare le boulanger." },
        { id: "ko2", label: "Le boulanger est préparé par le pain." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "apt-e",
      prompt: "Quelle est la bonne forme passive ?",
      excerpt: "Maya construit un château de sable.",
      choices: [
        { id: "ok", label: "Un château de sable est construit par Maya." },
        { id: "ko1", label: "Un château de sable est construite par Maya." },
        { id: "ko2", label: "Maya est construite par un château de sable." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "apt-f",
      prompt: "Quelle est la bonne forme passive ?",
      excerpt: "Les guides visitent le musée.",
      choices: [
        { id: "ok", label: "Le musée est visité par les guides." },
        { id: "ko1", label: "Le musée sont visités par les guides." },
        { id: "ko2", label: "Les guides sont visités par le musée." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "apt-g",
      prompt: "Quelle est la bonne forme passive ?",
      excerpt: "Le vent agite les drapeaux.",
      choices: [
        { id: "ok", label: "Les drapeaux sont agités par le vent." },
        { id: "ko1", label: "Les drapeaux est agité par le vent." },
        { id: "ko2", label: "Le vent est agité par les drapeaux." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "apt-h",
      prompt: "Quelle est la bonne forme passive ?",
      excerpt: "Hugo coupe le gâteau.",
      choices: [
        { id: "ok", label: "Le gâteau est coupé par Hugo." },
        { id: "ko1", label: "Le gâteau coupe Hugo." },
        { id: "ko2", label: "Hugo est coupé par le gâteau." },
      ],
      correctChoiceId: "ok",
    },
  ],
};

/** Exercice 9ème — Transformer passif → actif. */
export const FORME_PASSIVE_ACTIVE_TRANSFORM_QUIZ: TextesQuiz = {
  id: "transformer-passif-actif",
  lessonId: "forme-active-passive",
  title: "Transformer Passif → actif",
  intro:
    "Choisis la bonne phrase à la forme active. Le sujet du passif redevient CVD ; le complément d’agent redevient sujet.",
  items: [
    {
      id: "pat-a",
      prompt: "Quelle est la bonne forme active ?",
      excerpt: "La porte est fermée par le gardien.",
      choices: [
        { id: "ok", label: "Le gardien ferme la porte." },
        { id: "ko1", label: "La porte ferme le gardien." },
        { id: "ko2", label: "Le gardien est fermé par la porte." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "pat-b",
      prompt: "Quelle est la bonne forme active ?",
      excerpt: "Les devoirs sont corrigés par le professeur.",
      choices: [
        { id: "ok", label: "Le professeur corrige les devoirs." },
        { id: "ko1", label: "Les devoirs corrigent le professeur." },
        { id: "ko2", label: "Le professeur est corrigé par les devoirs." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "pat-c",
      prompt: "Quelle est la bonne forme active ?",
      excerpt: "Le message est envoyé par Inès.",
      choices: [
        { id: "ok", label: "Inès envoie le message." },
        { id: "ko1", label: "Le message envoie Inès." },
        { id: "ko2", label: "Inès est envoyée par le message." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "pat-d",
      prompt: "Quelle est la bonne forme active ?",
      excerpt: "La route est inondée par la pluie.",
      choices: [
        { id: "ok", label: "La pluie inonde la route." },
        { id: "ko1", label: "La route inonde la pluie." },
        { id: "ko2", label: "La pluie est inondée par la route." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "pat-e",
      prompt: "Quelle est la bonne forme active ?",
      excerpt: "Les clés sont perdues par Adam.",
      choices: [
        { id: "ok", label: "Adam perd les clés." },
        { id: "ko1", label: "Les clés perdent Adam." },
        { id: "ko2", label: "Adam est perdu par les clés." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "pat-f",
      prompt: "Quelle est la bonne forme active ?",
      excerpt: "Le jus est pressé par la vendeuse.",
      choices: [
        { id: "ok", label: "La vendeuse presse le jus." },
        { id: "ko1", label: "Le jus presse la vendeuse." },
        { id: "ko2", label: "La vendeuse est pressée par le jus." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "pat-g",
      prompt: "Quelle est la bonne forme active ?",
      excerpt: "Les cartables sont portés par les élèves.",
      choices: [
        { id: "ok", label: "Les élèves portent les cartables." },
        { id: "ko1", label: "Les cartables portent les élèves." },
        { id: "ko2", label: "Les élèves sont portés par les cartables." },
      ],
      correctChoiceId: "ok",
    },
    {
      id: "pat-h",
      prompt: "Quelle est la bonne forme active ?",
      excerpt: "La vérité est dite par le témoin.",
      choices: [
        { id: "ok", label: "Le témoin dit la vérité." },
        { id: "ko1", label: "La vérité dit le témoin." },
        { id: "ko2", label: "Le témoin est dit par la vérité." },
      ],
      correctChoiceId: "ok",
    },
  ],
};

/** Exercice 9ème — Phrase simple / complexe. */
export const PHRASE_SIMPLE_COMPLEXE_QUIZ: TextesQuiz = {
  id: "simple-ou-complexe",
  lessonId: "phrase-simple-complexe",
  title: "Exercice : phrase simple ou complexe ?",
  intro:
    "Indique si chaque phrase est simple ou complexe. Un item à la fois.",
  items: [
    {
      id: "psc-a",
      prompt: "Cette phrase est-elle simple ou complexe ?",
      excerpt: "Emma prépare son sac.",
      choices: [
        { id: "simple", label: "Simple" },
        { id: "complexe", label: "Complexe" },
      ],
      correctChoiceId: "simple",
    },
    {
      id: "psc-b",
      prompt: "Cette phrase est-elle simple ou complexe ?",
      excerpt:
        "Emma prépare son sac pendant que son frère cherche ses chaussures.",
      choices: [
        { id: "simple", label: "Simple" },
        { id: "complexe", label: "Complexe" },
      ],
      correctChoiceId: "complexe",
    },
    {
      id: "psc-c",
      prompt: "Cette phrase est-elle simple ou complexe ?",
      excerpt: "Nous voulons partir tôt.",
      choices: [
        { id: "simple", label: "Simple (partir = infinitif)" },
        { id: "complexe", label: "Complexe" },
      ],
      correctChoiceId: "simple",
    },
    {
      id: "psc-d",
      prompt: "Cette phrase est-elle simple ou complexe ?",
      excerpt: "Le bus arrive et les élèves montent.",
      choices: [
        { id: "simple", label: "Simple" },
        { id: "complexe", label: "Complexe" },
      ],
      correctChoiceId: "complexe",
    },
    {
      id: "psc-e",
      prompt: "Cette phrase est-elle simple ou complexe ?",
      excerpt: "Quand la cloche sonne, les élèves entrent en classe.",
      choices: [
        { id: "simple", label: "Simple" },
        { id: "complexe", label: "Complexe" },
      ],
      correctChoiceId: "complexe",
    },
  ],
};

/** Exercice 9ème — Juxtaposition / coordination / subordination. */
export const JUXTAPOSITION_COORDINATION_SUBORDINATION_QUIZ: TextesQuiz = {
  id: "juxta-coord-subord",
  lessonId: "juxtaposition-coordination-subordination",
  title: "Exercice : juxtaposition, coordination ou subordination ?",
  intro:
    "Indique comment les propositions sont reliées. Un item à la fois.",
  items: [
    {
      id: "jcs-a",
      prompt: "Comment les propositions sont-elles reliées ?",
      excerpt: "Le soleil se couche, la ville s’éclaire.",
      highlightInExcerpt: ",",
      choices: [
        { id: "juxta", label: "Juxtaposition" },
        { id: "coord", label: "Coordination" },
        { id: "subord", label: "Subordination" },
      ],
      correctChoiceId: "juxta",
    },
    {
      id: "jcs-b",
      prompt: "Comment les propositions sont-elles reliées ?",
      excerpt: "Je voulais sortir mais il pleuvait.",
      highlightInExcerpt: "mais",
      choices: [
        { id: "juxta", label: "Juxtaposition" },
        { id: "coord", label: "Coordination" },
        { id: "subord", label: "Subordination" },
      ],
      correctChoiceId: "coord",
    },
    {
      id: "jcs-c",
      prompt: "Comment les propositions sont-elles reliées ?",
      excerpt: "Je reste ici parce que j’attends mon frère.",
      highlightInExcerpt: "parce que",
      choices: [
        { id: "juxta", label: "Juxtaposition" },
        { id: "coord", label: "Coordination" },
        { id: "subord", label: "Subordination" },
      ],
      correctChoiceId: "subord",
    },
    {
      id: "jcs-d",
      prompt: "Comment les propositions sont-elles reliées ?",
      excerpt: "Dépêche-toi, le bus arrive.",
      highlightInExcerpt: ",",
      choices: [
        { id: "juxta", label: "Juxtaposition" },
        { id: "coord", label: "Coordination" },
        { id: "subord", label: "Subordination" },
      ],
      correctChoiceId: "juxta",
    },
    {
      id: "jcs-e",
      prompt: "Comment les propositions sont-elles reliées ?",
      excerpt: "Quand la cloche sonne, les élèves entrent.",
      highlightInExcerpt: "Quand",
      choices: [
        { id: "juxta", label: "Juxtaposition" },
        { id: "coord", label: "Coordination" },
        { id: "subord", label: "Subordination" },
      ],
      correctChoiceId: "subord",
    },
  ],
};

/** Exercice 1 — Mots variables (QCM). */
export const MOTS_VARIABLES_QCM: TextesQuiz = {
  id: "classes-variables-qcm",
  lessonId: "mots-variables",
  title: "Exercice 1 : reconnaître les mots variables",
  intro: "Indique la classe du mot ou du groupe. Un item à la fois.",
  items: [
    {
      id: "mv-a",
      prompt: "Quelle est la classe du mot « cartable » ?",
      excerpt: "Léa range son cartable.",
      choices: [
        { id: "nom", label: "Nom" },
        { id: "verbe", label: "Verbe" },
        { id: "adj", label: "Adjectif" },
      ],
      correctChoiceId: "nom",
    },
    {
      id: "mv-b",
      prompt: "Quelle est la classe du mot « ces » ?",
      excerpt: "Ces élèves écoutent attentivement.",
      choices: [
        { id: "det", label: "Déterminant" },
        { id: "pronom", label: "Pronom" },
        { id: "adv", label: "Adverbe" },
      ],
      correctChoiceId: "det",
    },
    {
      id: "mv-c",
      prompt: "Quelle est la classe du mot « rapide » ?",
      excerpt: "Un train rapide traverse la ville.",
      choices: [
        { id: "adj", label: "Adjectif" },
        { id: "adv", label: "Adverbe" },
        { id: "nom", label: "Nom" },
      ],
      correctChoiceId: "adj",
    },
    {
      id: "mv-d",
      prompt: "Quelle est la classe du mot « gagne » ?",
      excerpt: "Noah gagne le match.",
      choices: [
        { id: "verbe", label: "Verbe" },
        { id: "nom", label: "Nom" },
        { id: "adj", label: "Adjectif" },
      ],
      correctChoiceId: "verbe",
    },
    {
      id: "mv-e",
      prompt: "Quelle est la classe du mot « Elle » ?",
      excerpt: "Léa lit. Elle est concentrée.",
      choices: [
        { id: "pronom", label: "Pronom" },
        { id: "det", label: "Déterminant" },
        { id: "nom", label: "Nom" },
      ],
      correctChoiceId: "pronom",
    },
  ],
};

/** Exercice 1 — Groupes de mots (QCM). */
export const GROUPES_MOTS_QCM: TextesQuiz = {
  id: "groupes-mots-qcm",
  lessonId: "groupes-mots",
  title: "Exercice 1 : reconnaître les groupes",
  intro: "Indique le type de groupe souligné. Un item à la fois.",
  items: [
    {
      id: "gm-a",
      prompt: "Quel groupe forme « un petit carnet » ?",
      excerpt: "Un petit carnet est sur la table.",
      choices: [
        { id: "gn", label: "Groupe nominal" },
        { id: "gv", label: "Groupe verbal" },
        { id: "gadv", label: "Groupe adverbial" },
      ],
      correctChoiceId: "gn",
    },
    {
      id: "gm-b",
      prompt: "Quel groupe forme « a ouvert la porte » ?",
      excerpt: "Adam a ouvert la porte.",
      choices: [
        { id: "gv", label: "Groupe verbal" },
        { id: "gn", label: "Groupe nominal" },
        { id: "gadj", label: "Groupe adjectival" },
      ],
      correctChoiceId: "gv",
    },
    {
      id: "gm-c",
      prompt: "Quel groupe forme « très fier » ?",
      excerpt: "Noah est très fier.",
      choices: [
        { id: "gadj", label: "Groupe adjectival" },
        { id: "gadv", label: "Groupe adverbial" },
        { id: "gn", label: "Groupe nominal" },
      ],
      correctChoiceId: "gadj",
    },
    {
      id: "gm-d",
      prompt: "Quel groupe forme « fort heureusement » ?",
      excerpt: "Fort heureusement, Léa a révisé.",
      choices: [
        { id: "gadv", label: "Groupe adverbial" },
        { id: "gadj", label: "Groupe adjectival" },
        { id: "gv", label: "Groupe verbal" },
      ],
      correctChoiceId: "gadv",
    },
    {
      id: "gm-e",
      prompt: "Quel groupe forme « près de la fenêtre » ?",
      excerpt: "Adam lit près de la fenêtre.",
      choices: [
        { id: "gnp", label: "Groupe nominal prépositionnel" },
        { id: "gn", label: "Groupe nominal" },
        { id: "gadv", label: "Groupe adverbial" },
      ],
      correctChoiceId: "gnp",
    },
    {
      id: "gm-f",
      prompt: "Quel groupe forme « de venir » ?",
      excerpt: "On lui a demandé de venir.",
      choices: [
        { id: "gip", label: "Groupe infinitif prépositionnel" },
        { id: "gv", label: "Groupe verbal" },
        { id: "gnp", label: "Groupe nominal prépositionnel" },
      ],
      correctChoiceId: "gip",
    },
  ],
};

/** Exercice — Mots invariables (QCM). */
export const MOTS_INVARIABLES_QCM: TextesQuiz = {
  id: "classes-invariables-qcm",
  lessonId: "mots-invariables",
  title: "Exercice 1 : reconnaître les mots invariables",
  intro: "Indique la classe du mot invariable. Un item à la fois.",
  items: [
    {
      id: "mi-a",
      prompt: "Quelle est la classe du mot « vite » ?",
      excerpt: "Noah court vite.",
      choices: [
        { id: "adv", label: "Adverbe" },
        { id: "adj", label: "Adjectif" },
        { id: "prep", label: "Préposition" },
      ],
      correctChoiceId: "adv",
    },
    {
      id: "mi-b",
      prompt: "Quelle est la classe du mot « parce que » ?",
      excerpt: "Je reste ici parce qu’il pleut.",
      choices: [
        { id: "subord", label: "Conjonction de subordination" },
        { id: "coord", label: "Conjonction de coordination" },
        { id: "prep", label: "Préposition" },
      ],
      correctChoiceId: "subord",
    },
    {
      id: "mi-c",
      prompt: "Quelle est la classe du mot « dans » ?",
      excerpt: "Maya lit dans le jardin.",
      choices: [
        { id: "prep", label: "Préposition" },
        { id: "adv", label: "Adverbe" },
        { id: "det", label: "Déterminant" },
      ],
      correctChoiceId: "prep",
    },
    {
      id: "mi-d",
      prompt: "Quelle est la classe du mot « mais » ?",
      excerpt: "Il pleut mais nous sortons.",
      choices: [
        { id: "coord", label: "Conjonction de coordination" },
        { id: "subord", label: "Conjonction de subordination" },
        { id: "adv", label: "Adverbe" },
      ],
      correctChoiceId: "coord",
    },
    {
      id: "mi-e",
      prompt: "Quelle est la classe du mot « Ouf » ?",
      excerpt: "Ouf ! J’ai fini.",
      choices: [
        { id: "inter", label: "Interjection" },
        { id: "adv", label: "Adverbe" },
        { id: "nom", label: "Nom" },
      ],
      correctChoiceId: "inter",
    },
  ],
};

const QUIZZES: readonly TextesQuiz[] = [
  TYPES_FORMES_PHRASES_QUIZ,
  TYPES_DECL_INTERRO_TRANSFORM_QUIZ,
  TYPES_DECL_IMPER_TRANSFORM_QUIZ,
  FORMES_AFF_NEG_TRANSFORM_QUIZ,
  FORMES_NEUTRE_EMPH_TRANSFORM_QUIZ,
  FORME_ACTIVE_PASSIVE_QUIZ,
  FORME_ACTIVE_PASSIVE_TRANSFORM_QUIZ,
  FORME_PASSIVE_ACTIVE_TRANSFORM_QUIZ,
  PHRASE_SIMPLE_COMPLEXE_QUIZ,
  JUXTAPOSITION_COORDINATION_SUBORDINATION_QUIZ,
  MOTS_VARIABLES_QCM,
  GROUPES_MOTS_QCM,
  MOTS_INVARIABLES_QCM,
];

export function grammaireQuizKey(quiz: TextesQuiz): string {
  return quiz.id ?? quiz.lessonId;
}

export function listGrammaireQuizzes(lessonId: string): readonly TextesQuiz[] {
  return QUIZZES.filter((q) => q.lessonId === lessonId && q.items.length > 0);
}

/** `exerciceParam` : id du quiz, ou `1` / omis → premier quiz de la leçon. */
export function getGrammaireQuiz(
  lessonId: string,
  exerciceParam?: string | null,
): TextesQuiz | undefined {
  const quizzes = listGrammaireQuizzes(lessonId);
  if (quizzes.length === 0) return undefined;
  if (!exerciceParam || exerciceParam === "1") return quizzes[0];
  const found = quizzes.find((q) => grammaireQuizKey(q) === exerciceParam);
  return found;
}

export type GrammaireExerciseLink = {
  id: string;
  title: string;
  itemCount: number;
};

/** Tous les exercices d’une leçon (QCM + analyse + ranger/relier). */
export function listGrammaireExercises(lessonId: string): GrammaireExerciseLink[] {
  const qcm = listGrammaireQuizzes(lessonId).map((q) => ({
    id: grammaireQuizKey(q),
    title: q.title,
    itemCount: q.items.length,
  }));
  const analyze = listAnalyzeQuizzes(lessonId).map((q) => ({
    id: q.id,
    title: q.title,
    itemCount: q.items.length,
  }));
  const sortMatch = listSortMatchQuizzes(lessonId).map((q) => ({
    id: q.id,
    title: q.title,
    itemCount: q.screens.length,
  }));
  const wordClassTag = listWordClassTagQuizzes(lessonId).map((q) => ({
    id: q.id,
    title: q.title,
    itemCount: q.screens.reduce(
      (n, s) => n + s.segments.filter((seg) => seg.correctClass != null).length,
      0,
    ),
  }));
  return [...qcm, ...analyze, ...sortMatch, ...wordClassTag];
}

export type GrammaireExercise =
  | { kind: "qcm"; quiz: TextesQuiz }
  | { kind: "analyze"; quiz: AnalyzeQuiz }
  | { kind: "sortMatch"; quiz: SortMatchQuiz }
  | { kind: "wordClassTag"; quiz: WordClassTagQuiz };

export function getGrammaireExercise(
  lessonId: string,
  exerciceParam?: string | null,
): GrammaireExercise | undefined {
  if (exerciceParam) {
    const analyze = getAnalyzeQuiz(lessonId, exerciceParam);
    if (analyze) return { kind: "analyze", quiz: analyze };
    const sortMatch = getSortMatchQuiz(lessonId, exerciceParam);
    if (sortMatch) return { kind: "sortMatch", quiz: sortMatch };
    const wordClassTag = getWordClassTagQuiz(lessonId, exerciceParam);
    if (wordClassTag) return { kind: "wordClassTag", quiz: wordClassTag };
  }
  const qcm = getGrammaireQuiz(lessonId, exerciceParam);
  if (qcm) return { kind: "qcm", quiz: qcm };
  if (!exerciceParam || exerciceParam === "1") {
    const firstAnalyze = listAnalyzeQuizzes(lessonId)[0];
    if (firstAnalyze) return { kind: "analyze", quiz: firstAnalyze };
    const firstSort = listSortMatchQuizzes(lessonId)[0];
    if (firstSort) return { kind: "sortMatch", quiz: firstSort };
    const firstTag = listWordClassTagQuizzes(lessonId)[0];
    if (firstTag) return { kind: "wordClassTag", quiz: firstTag };
  }
  return undefined;
}
