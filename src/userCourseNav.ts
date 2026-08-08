import type { MenuProps } from "antd";
import { LEXIGO_NAME } from "./brand";
import {
  CONJUGATION_TOPIC,
  FABRIQUE_GAME,
  MULTIPLICATION_TOPIC,
  ORTHOGRAPHE_TOPIC,
  SPACE_QUEST_GAME,
} from "./gameCatalog";

export type UserClasse = { key: string; label: string };

export type UserGroupe = { key: string; label: string };

export type UserMatiere = { key: string; label: string; subject: string };

/** Sélection complète : Classe → Groupe → Matière */
export type UserCourseSelection = {
  classe: UserClasse;
  groupe: UserGroupe;
  matiere: UserMatiere;
};

export const USER_CLASSES: readonly UserClasse[] = [
  { key: "6", label: "6ème" },
  { key: "7", label: "7ème" },
  { key: "8", label: "8ème" },
  { key: "9", label: "9ème" },
  { key: "10", label: "10ème" },
  { key: "11", label: "11ème" },
];

export const USER_GROUPES: readonly UserGroupe[] = [
  { key: "langues", label: "Langues" },
  { key: "math-sciences", label: "Math & sciences" },
  { key: "sciences-humaines", label: "Sciences humaines" },
];

/** Matières disponibles par groupe (vide = entrée désactivée dans le menu). */
export const USER_MATIERES_BY_GROUPE: Readonly<Record<string, readonly UserMatiere[]>> = {
  langues: [
    { key: "francais", label: "Français", subject: "Français" },
    { key: "allemand", label: "Allemand", subject: "Allemand" },
  ],
  "math-sciences": [
    { key: "mathematiques", label: "Mathématiques", subject: "Mathématiques" },
  ],
  "sciences-humaines": [],
};

const MENU_KEY_PREFIX = {
  classe: "classe",
  groupe: "groupe",
  matiere: "matiere",
  vocabulaire: "vocabulaire",
  conjugaison: "conjugaison",
  orthographe: "orthographe",
  verbox: "verbox",
  verboxEntrainement: "verbox-entrainement",
  verboxPhrases: "verbox-phrases",
  dictees: "dictees",
  multiplication: "multiplication",
  fabrique: "fabrique",
  fusee: "fusee",
} as const;

export const VOCABULAIRE_VIEW = "vocabulaire";
/** Hub Français — conjugaison (cartes Verbox / Entraînement / Phrases). */
export const CONJUGAISON_HUB_VIEW = "conjugaison";
/** Hub Français — orthographe (Dictées, …). */
export const ORTHOGRAPHE_HUB_VIEW = "orthographe";
export const VERBOX_VIEW = "verbox";
export const VERBOX_ENTRAINEMENT_VIEW = "verbox-entrainement";
export const VERBOX_PHRASES_VIEW = "verbox-phrases";
export const DICTEE_VIEW = "dictees";
export const MULTIPLICATION_VIEW = "multiplication";
export const CALCULY_HOME_VIEW = "calculy";
export const FABRIQUE_VIEW = "fabrique";
export const SPACE_QUEST_HOME_VIEW = "space-quest";
export const FUSEE_VIEW = "fusee";

export type CourseView =
  | typeof VOCABULAIRE_VIEW
  | typeof CONJUGAISON_HUB_VIEW
  | typeof ORTHOGRAPHE_HUB_VIEW
  | typeof VERBOX_VIEW
  | typeof VERBOX_ENTRAINEMENT_VIEW
  | typeof VERBOX_PHRASES_VIEW
  | typeof DICTEE_VIEW
  | typeof MULTIPLICATION_VIEW
  | typeof CALCULY_HOME_VIEW
  | typeof FABRIQUE_VIEW
  | typeof SPACE_QUEST_HOME_VIEW
  | typeof FUSEE_VIEW;

function gameLeavesForMatiere(
  classeKey: string,
  groupeKey: string,
  matiere: UserMatiere,
): MenuProps["items"] {
  // Conjugaison + Orthographe : disponibles pour tous les niveaux 6ème–11ème.
  // Do not gate these leaves on classeKey.
  if (matiere.key === "francais") {
    return [
      {
        key: `${MENU_KEY_PREFIX.conjugaison}-${classeKey}-${groupeKey}-${matiere.key}`,
        label: CONJUGATION_TOPIC.label,
      },
      {
        key: `${MENU_KEY_PREFIX.orthographe}-${classeKey}-${groupeKey}-${matiere.key}`,
        label: ORTHOGRAPHE_TOPIC.label,
      },
    ];
  }
  if (matiere.key === "allemand") {
    return [
      {
        key: `${MENU_KEY_PREFIX.vocabulaire}-${classeKey}-${groupeKey}-${matiere.key}`,
        label: LEXIGO_NAME,
      },
    ];
  }
  if (matiere.key === "mathematiques") {
    return [
      {
        key: `${MENU_KEY_PREFIX.multiplication}-${classeKey}-${groupeKey}-${matiere.key}`,
        label: MULTIPLICATION_TOPIC.label,
      },
    ];
  }
  return [];
}

export function buildCoursMenuItems(): MenuProps["items"] {
  return USER_CLASSES.map((classe) => ({
    key: `${MENU_KEY_PREFIX.classe}-${classe.key}`,
    label: classe.label,
    children: USER_GROUPES.map((groupe) => {
      const matieres = USER_MATIERES_BY_GROUPE[groupe.key] ?? [];
      return {
        key: `${MENU_KEY_PREFIX.groupe}-${classe.key}-${groupe.key}`,
        label: groupe.label,
        children:
          matieres.length > 0
            ? matieres.map((matiere) => ({
                key: `${MENU_KEY_PREFIX.matiere}-${classe.key}-${groupe.key}-${matiere.key}`,
                label: matiere.label,
                children: gameLeavesForMatiere(classe.key, groupe.key, matiere),
              }))
            : [
                {
                  key: `${MENU_KEY_PREFIX.matiere}-${classe.key}-${groupe.key}-empty`,
                  label: "Bientôt disponible",
                  disabled: true,
                },
              ],
      };
    }),
  }));
}

function parseCoursLeafKey(rest: string): UserCourseSelection | null {
  if (rest.endsWith("-empty")) return null;

  for (const classe of USER_CLASSES) {
    const classePrefix = `${classe.key}-`;
    if (!rest.startsWith(classePrefix)) continue;
    const afterClasse = rest.slice(classePrefix.length);
    for (const groupe of USER_GROUPES) {
      const groupePrefix = `${groupe.key}-`;
      if (!afterClasse.startsWith(groupePrefix)) continue;
      const matiereKey = afterClasse.slice(groupePrefix.length);
      const matieres = USER_MATIERES_BY_GROUPE[groupe.key] ?? [];
      const matiere = matieres.find((m) => m.key === matiereKey);
      if (matiere) return { classe, groupe, matiere };
    }
  }
  return null;
}

export function parseCoursMenuKey(key: string): UserCourseSelection | null {
  if (key.startsWith(`${MENU_KEY_PREFIX.vocabulaire}-`)) {
    return parseCoursLeafKey(key.slice(`${MENU_KEY_PREFIX.vocabulaire}-`.length));
  }
  if (key.startsWith(`${MENU_KEY_PREFIX.conjugaison}-`)) {
    return parseCoursLeafKey(key.slice(`${MENU_KEY_PREFIX.conjugaison}-`.length));
  }
  if (key.startsWith(`${MENU_KEY_PREFIX.orthographe}-`)) {
    return parseCoursLeafKey(key.slice(`${MENU_KEY_PREFIX.orthographe}-`.length));
  }
  if (key.startsWith(`${MENU_KEY_PREFIX.dictees}-`)) {
    return parseCoursLeafKey(key.slice(`${MENU_KEY_PREFIX.dictees}-`.length));
  }
  if (key.startsWith(`${MENU_KEY_PREFIX.verboxEntrainement}-`)) {
    return parseCoursLeafKey(key.slice(`${MENU_KEY_PREFIX.verboxEntrainement}-`.length));
  }
  if (key.startsWith(`${MENU_KEY_PREFIX.verbox}-`)) {
    return parseCoursLeafKey(key.slice(`${MENU_KEY_PREFIX.verbox}-`.length));
  }
  if (key.startsWith(`${MENU_KEY_PREFIX.multiplication}-`)) {
    return parseCoursLeafKey(key.slice(`${MENU_KEY_PREFIX.multiplication}-`.length));
  }
  if (key.startsWith(`${MENU_KEY_PREFIX.fabrique}-`)) {
    return parseCoursLeafKey(key.slice(`${MENU_KEY_PREFIX.fabrique}-`.length));
  }
  if (key.startsWith(`${MENU_KEY_PREFIX.fusee}-`)) {
    return parseCoursLeafKey(key.slice(`${MENU_KEY_PREFIX.fusee}-`.length));
  }
  if (key.startsWith(`${MENU_KEY_PREFIX.matiere}-`)) {
    return parseCoursLeafKey(key.slice(`${MENU_KEY_PREFIX.matiere}-`.length));
  }
  return null;
}

export function isVocabulaireView(searchParams: URLSearchParams): boolean {
  return searchParams.get("view")?.trim() === VOCABULAIRE_VIEW;
}

export function isConjugaisonHubView(searchParams: URLSearchParams): boolean {
  return searchParams.get("view")?.trim() === CONJUGAISON_HUB_VIEW;
}

export function isVerboxView(searchParams: URLSearchParams): boolean {
  return searchParams.get("view")?.trim() === VERBOX_VIEW;
}

export function isVerboxEntrainementView(searchParams: URLSearchParams): boolean {
  return searchParams.get("view")?.trim() === VERBOX_ENTRAINEMENT_VIEW;
}

export function isVerboxPhrasesView(searchParams: URLSearchParams): boolean {
  return searchParams.get("view")?.trim() === VERBOX_PHRASES_VIEW;
}

export function isOrthographeHubView(searchParams: URLSearchParams): boolean {
  return searchParams.get("view")?.trim() === ORTHOGRAPHE_HUB_VIEW;
}

export function isDicteeView(searchParams: URLSearchParams): boolean {
  return searchParams.get("view")?.trim() === DICTEE_VIEW;
}

export function isMultiplicationView(searchParams: URLSearchParams): boolean {
  return searchParams.get("view")?.trim() === MULTIPLICATION_VIEW;
}

export function isCalculyHomeView(searchParams: URLSearchParams): boolean {
  return searchParams.get("view")?.trim() === CALCULY_HOME_VIEW;
}

export function isFabriqueView(searchParams: URLSearchParams): boolean {
  return searchParams.get("view")?.trim() === FABRIQUE_VIEW;
}

export function isSpaceQuestHomeView(searchParams: URLSearchParams): boolean {
  return searchParams.get("view")?.trim() === SPACE_QUEST_HOME_VIEW;
}

export function isFuseeView(searchParams: URLSearchParams): boolean {
  return searchParams.get("view")?.trim() === FUSEE_VIEW;
}

export function courseSelectionToSearchParams(
  selection: UserCourseSelection,
  options?: { view?: CourseView },
): URLSearchParams {
  const params = new URLSearchParams();
  params.set("annee", selection.classe.key);
  params.set("groupe", selection.groupe.key);
  params.set("matiere", selection.matiere.key);
  params.set("subject", selection.matiere.subject);
  if (options?.view) params.set("view", options.view);
  return params;
}

export function courseSelectionFromSearchParams(params: URLSearchParams): UserCourseSelection | null {
  const classeKey = params.get("annee")?.trim();
  const groupeKey = params.get("groupe")?.trim();
  const matiereKey = params.get("matiere")?.trim();
  if (!classeKey || !groupeKey || !matiereKey) return null;

  const classe = USER_CLASSES.find((c) => c.key === classeKey);
  const groupe = USER_GROUPES.find((g) => g.key === groupeKey);
  const matieres = USER_MATIERES_BY_GROUPE[groupeKey] ?? [];
  const matiere = matieres.find((m) => m.key === matiereKey);
  if (!classe || !groupe || !matiere) return null;

  return { classe, groupe, matiere };
}

export function formatCourseSelectionLabel(selection: UserCourseSelection): string {
  return `${selection.classe.label} · ${selection.matiere.label}`;
}

export function viewForMenuKey(key: string): CourseView | undefined {
  if (key.startsWith(`${MENU_KEY_PREFIX.vocabulaire}-`)) return VOCABULAIRE_VIEW;
  if (key.startsWith(`${MENU_KEY_PREFIX.conjugaison}-`)) return CONJUGAISON_HUB_VIEW;
  if (key.startsWith(`${MENU_KEY_PREFIX.orthographe}-`)) return ORTHOGRAPHE_HUB_VIEW;
  if (key.startsWith(`${MENU_KEY_PREFIX.dictees}-`)) return DICTEE_VIEW;
  if (key.startsWith(`${MENU_KEY_PREFIX.verboxEntrainement}-`)) return VERBOX_ENTRAINEMENT_VIEW;
  if (key.startsWith(`${MENU_KEY_PREFIX.verboxPhrases}-`)) return VERBOX_PHRASES_VIEW;
  if (key.startsWith(`${MENU_KEY_PREFIX.verbox}-`)) return VERBOX_VIEW;
  if (key.startsWith(`${MENU_KEY_PREFIX.multiplication}-`)) return MULTIPLICATION_VIEW;
  if (key.startsWith(`${MENU_KEY_PREFIX.fabrique}-`)) return FABRIQUE_VIEW;
  if (key.startsWith(`${MENU_KEY_PREFIX.fusee}-`)) return FUSEE_VIEW;
  return undefined;
}

export { FABRIQUE_GAME, SPACE_QUEST_GAME };
