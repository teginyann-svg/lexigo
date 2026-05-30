import type { MenuProps } from "antd";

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
  langues: [{ key: "allemand", label: "Allemand", subject: "Allemand" }],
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
  fusee: "fusee",
} as const;

export const VOCABULAIRE_VIEW = "vocabulaire";
export const FUSEE_VIEW = "fusee";

export type CourseView = typeof VOCABULAIRE_VIEW | typeof FUSEE_VIEW;

function gameLeavesForMatiere(
  classeKey: string,
  groupeKey: string,
  matiere: UserMatiere,
): MenuProps["items"] {
  if (matiere.key === "allemand") {
    return [
      {
        key: `${MENU_KEY_PREFIX.vocabulaire}-${classeKey}-${groupeKey}-${matiere.key}`,
        label: "Vocabulaire",
      },
    ];
  }
  if (matiere.key === "mathematiques") {
    return [
      {
        key: `${MENU_KEY_PREFIX.fusee}-${classeKey}-${groupeKey}-${matiere.key}`,
        label: "Fusée Multiplication",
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
  if (key.startsWith(`${MENU_KEY_PREFIX.fusee}-`)) return FUSEE_VIEW;
  return undefined;
}
