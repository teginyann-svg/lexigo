import type { To } from "react-router-dom";
import { isAdminAreaAvailable } from "../routes/appPaths";
import {
  ADMIN_HOME_PATH,
  CHILD_SELECT_PATH,
  PARENT_APP_PATH,
  PARENT_CHILDREN_NEW_PATH,
  PARENT_CHILDREN_PATH,
  PARENT_FORGOT_PASSWORD_PATH,
  PARENT_LOGIN_PATH,
  PARENT_RESET_PASSWORD_PATH,
  PARENT_SIGNUP_PATH,
  PARENT_SUBSCRIBE_PATH,
  USER_HOME_PATH,
  adminListEditPath,
  childPinPath,
  childPlayPath,
} from "../routes/appPaths";
import {
  USER_CLASSES,
  USER_GROUPES,
  USER_MATIERES_BY_GROUPE,
  courseSelectionToSearchParams,
  type UserCourseSelection,
} from "../userCourseNav";
import {
  calculyHomeSearchParams,
  fabriqueCatalogSearchParams,
  fuseeCatalogSearchParams,
  multiplicationHubSearchParams,
  spaceQuestHomeSearchParams,
} from "../pages/user/multiplicationNav";
import {
  geometrieCoursSearchParams,
  geometrieFiguresSearchParams,
  geometrieHubSearchParams,
} from "../pages/user/geometryNav";
import { devRouteLabel } from "./devNav";

/** List id from `server/data/lists.json` (first entry) — change if missing locally. */
export const DEV_SAMPLE_LIST_ID = "1bf2d4cd-d68c-41fb-8226-a54da7a51caf";

export const DEV_SAMPLE_CHILD_ID = "demo-child";

/** Classe utilisée pour les liens cours / Calculy (doit exister dans `USER_CLASSES`). */
export const DEV_DEFAULT_ANNEE = "9";

export const DEV_SIXIEME_ANNEE = "6";

export const DEV_SEPTIEME_ANNEE = "7";

export const DEV_HUITIEME_ANNEE = "8";

function devCourseSelection(
  classeKey: string,
  groupeKey: string,
  matiereKey: string,
): UserCourseSelection {
  const classe = USER_CLASSES.find((c) => c.key === classeKey);
  const groupe = USER_GROUPES.find((g) => g.key === groupeKey);
  const matiere = (USER_MATIERES_BY_GROUPE[groupeKey] ?? []).find((m) => m.key === matiereKey);
  if (!classe || !groupe || !matiere) {
    throw new Error(`devScreenRoutes: invalid selection ${classeKey}/${groupeKey}/${matiereKey}`);
  }
  return { classe, groupe, matiere };
}

export const DEV_MATH_SELECTION = devCourseSelection(
  DEV_DEFAULT_ANNEE,
  "math-sciences",
  "mathematiques",
);

export const DEV_MATH_SIXIEME_SELECTION = devCourseSelection(
  DEV_SIXIEME_ANNEE,
  "math-sciences",
  "mathematiques",
);

export const DEV_MATH_SEPTIEME_SELECTION = devCourseSelection(
  DEV_SEPTIEME_ANNEE,
  "math-sciences",
  "mathematiques",
);

export const DEV_MATH_HUITIEME_SELECTION = devCourseSelection(
  DEV_HUITIEME_ANNEE,
  "math-sciences",
  "mathematiques",
);

export const DEV_LANG_SELECTION = devCourseSelection(DEV_DEFAULT_ANNEE, "langues", "allemand");

export const DEV_FR_SELECTION = devCourseSelection(DEV_DEFAULT_ANNEE, "langues", "francais");

function homeWith(params: URLSearchParams): To {
  return { pathname: USER_HOME_PATH, search: `?${params.toString()}` };
}

function fabriquePlayTo(table: number, tier: number, annee = DEV_DEFAULT_ANNEE): To {
  return {
    pathname: "/math/fabrique",
    search: `?${new URLSearchParams({
      table: String(table),
      tier: String(tier),
      annee,
    }).toString()}`,
  };
}

function fuseePlayTo(niveau: number, annee = DEV_DEFAULT_ANNEE): To {
  return {
    pathname: "/math/fusee",
    search: `?${new URLSearchParams({ niveau: String(niveau), annee }).toString()}`,
  };
}

export type DevScreenLink = {
  label: string;
  to: To;
  /** Chemin affiché sous le titre (dérivé de `to` si omis). */
  pathLabel?: string;
  note?: string;
};

export type DevScreenSection = {
  title: string;
  links: DevScreenLink[];
};

export function getDevScreenSections(): DevScreenSection[] {
  const math = DEV_MATH_SELECTION;
  const math6 = DEV_MATH_SIXIEME_SELECTION;
  const math7 = DEV_MATH_SEPTIEME_SELECTION;
  const math8 = DEV_MATH_HUITIEME_SELECTION;
  const lang = DEV_LANG_SELECTION;
  const fr = DEV_FR_SELECTION;

  const sections: DevScreenSection[] = [
    {
      title: "Accueil & cours (shell utilisateur)",
      links: [
        { label: "Accueil (vide)", to: USER_HOME_PATH },
        {
          label: "Accueil — cours Math 9ème sélectionné",
          to: homeWith(courseSelectionToSearchParams(math)),
          note: "Sans `view` : invite à choisir une activité dans le menu Cours",
        },
        {
          label: "Hub tables de multiplication",
          to: homeWith(multiplicationHubSearchParams(math)),
        },
        {
          label: "Géométrie — hub",
          to: homeWith(geometrieHubSearchParams(math)),
        },
        {
          label: "Géométrie — Figures planes (cours)",
          to: homeWith(geometrieFiguresSearchParams(math)),
        },
        {
          label: "Géométrie — leçon (point, droite…)",
          to: homeWith(
            geometrieCoursSearchParams(math, { lecon: "point-droite-segment" }),
          ),
        },
        {
          label: "Calculy — landing",
          to: homeWith(calculyHomeSearchParams(math)),
        },
        {
          label: "Calculy — catalogue Fabrique",
          to: homeWith(fabriqueCatalogSearchParams(math)),
        },
        {
          label: "Space Quest — landing",
          to: homeWith(spaceQuestHomeSearchParams(math)),
        },
        {
          label: "Fusée — catalogue Space Quest",
          to: homeWith(fuseeCatalogSearchParams(math)),
        },
        {
          label: "Lexigo — catalogue vocabulaire",
          to: homeWith(
            courseSelectionToSearchParams(lang, { view: "vocabulaire" }),
          ),
        },
        {
          label: "Français — Conjugaison (hub)",
          to: homeWith(courseSelectionToSearchParams(fr, { view: "conjugaison" })),
        },
        {
          label: "Français — Verbox",
          to: homeWith(courseSelectionToSearchParams(fr, { view: "verbox" })),
        },
        {
          label: "Français — Verbox Entraînement",
          to: homeWith(courseSelectionToSearchParams(fr, { view: "verbox-entrainement" })),
        },
        {
          label: "Français — Verbox Phrases",
          to: homeWith(courseSelectionToSearchParams(fr, { view: "verbox-phrases" })),
        },
        {
          label: "Français — Orthographe (hub)",
          to: homeWith(courseSelectionToSearchParams(fr, { view: "orthographe" })),
        },
        {
          label: "Français — Dictées",
          to: homeWith(courseSelectionToSearchParams(fr, { view: "dictees" })),
        },
      ],
    },
    {
      title: "Cours 6ème — tables de multiplication",
      links: [
        {
          label: "Accueil — cours Math 6ème sélectionné",
          to: homeWith(courseSelectionToSearchParams(math6)),
        },
        {
          label: "Hub tables de multiplication (6ème)",
          to: homeWith(multiplicationHubSearchParams(math6)),
        },
        {
          label: "Calculy — catalogue Fabrique (tables 2–9)",
          to: homeWith(fabriqueCatalogSearchParams(math6)),
        },
        {
          label: "Fusée — catalogue (3 missions)",
          to: homeWith(fuseeCatalogSearchParams(math6)),
        },
        {
          label: "Fabrique — table 2, niveau 1 (6ème)",
          to: fabriquePlayTo(2, 1, DEV_SIXIEME_ANNEE),
        },
        {
          label: "Fusée — niveau 1 (6ème)",
          to: fuseePlayTo(1, DEV_SIXIEME_ANNEE),
        },
      ],
    },
    {
      title: "Cours 7ème — tables de multiplication",
      links: [
        {
          label: "Accueil — cours Math 7ème sélectionné",
          to: homeWith(courseSelectionToSearchParams(math7)),
        },
        {
          label: "Hub tables de multiplication (7ème)",
          to: homeWith(multiplicationHubSearchParams(math7)),
        },
        {
          label: "Calculy — catalogue Fabrique (tables 2–10)",
          to: homeWith(fabriqueCatalogSearchParams(math7)),
        },
        {
          label: "Fusée — catalogue (3 missions)",
          to: homeWith(fuseeCatalogSearchParams(math7)),
        },
        {
          label: "Fabrique — table 2, niveau 1 (7ème)",
          to: fabriquePlayTo(2, 1, DEV_SEPTIEME_ANNEE),
        },
        {
          label: "Fusée — niveau 1 (7ème)",
          to: fuseePlayTo(1, DEV_SEPTIEME_ANNEE),
        },
      ],
    },
    {
      title: "Cours 8ème — tables de multiplication",
      links: [
        {
          label: "Accueil — cours Math 8ème sélectionné",
          to: homeWith(courseSelectionToSearchParams(math8)),
        },
        {
          label: "Hub tables de multiplication (8ème)",
          to: homeWith(multiplicationHubSearchParams(math8)),
        },
        {
          label: "Calculy — catalogue Fabrique (tables 2–12)",
          to: homeWith(fabriqueCatalogSearchParams(math8)),
        },
        {
          label: "Fusée — catalogue (3 missions)",
          to: homeWith(fuseeCatalogSearchParams(math8)),
        },
        {
          label: "Fabrique — table 2, niveau 1 (8ème)",
          to: fabriquePlayTo(2, 1, DEV_HUITIEME_ANNEE),
        },
        {
          label: "Fusée — tables difficiles (8ème)",
          to: fuseePlayTo(3, DEV_HUITIEME_ANNEE),
        },
      ],
    },
    {
      title: "Calculy — jeux",
      links: [
        {
          label: "Fabrique — table 2, niveau 1",
          to: fabriquePlayTo(2, 1),
          note: "Connexion parent recommandée pour la progression",
        },
        {
          label: "Fabrique — table 2, niveau 2",
          to: fabriquePlayTo(2, 2),
        },
        {
          label: "Fabrique — table 2, niveau 3",
          to: fabriquePlayTo(2, 3),
        },
        { label: "Fusée — mission facile", to: fuseePlayTo(1) },
        { label: "Fusée — mission moyenne", to: fuseePlayTo(2) },
        { label: "Fusée — mission difficile", to: fuseePlayTo(3) },
      ],
    },
    {
      title: "Lexigo — révision (listes)",
      links: [
        {
          label: "Swipe",
          to: `/swipe/${DEV_SAMPLE_LIST_ID}`,
          note: `Liste exemple · id=${DEV_SAMPLE_LIST_ID.slice(0, 8)}…`,
        },
        {
          label: "Défi (WordChest)",
          to: `/defi/${DEV_SAMPLE_LIST_ID}`,
        },
        {
          label: "Legacy /play → Swipe",
          to: `/play/${DEV_SAMPLE_LIST_ID}`,
          note: "Redirige vers Swipe",
        },
      ],
    },
    {
      title: "Parent",
      links: [
        { label: "Connexion", to: PARENT_LOGIN_PATH },
        { label: "Mot de passe oublié", to: PARENT_FORGOT_PASSWORD_PATH },
        { label: "Nouveau mot de passe (lien email)", to: PARENT_RESET_PASSWORD_PATH },
        { label: "Inscription", to: PARENT_SIGNUP_PATH },
        {
          label: "Tableau de bord",
          to: PARENT_APP_PATH,
          note: "Redirige vers /login si non connecté",
        },
        { label: "Abonnement", to: PARENT_SUBSCRIBE_PATH, note: "Auth parent requise" },
        { label: "Enfants", to: PARENT_CHILDREN_PATH, note: "Auth parent requise" },
        { label: "Nouvel enfant", to: PARENT_CHILDREN_NEW_PATH, note: "Auth parent requise" },
      ],
    },
    {
      title: "Enfant",
      links: [
        { label: "Choisir un enfant", to: CHILD_SELECT_PATH },
        {
          label: "Code PIN",
          to: childPinPath(DEV_SAMPLE_CHILD_ID),
          note: "Remplace childId par un id réel du foyer",
        },
        {
          label: "Catalogue de jeux",
          to: childPlayPath(DEV_SAMPLE_CHILD_ID),
          note: "Session enfant + PIN requis",
        },
      ],
    },
    {
      title: "Design system",
      links: [
        {
          label: "Figma Colors (noms + rangs 1–10)",
          to: "/dev/palette",
          note: "src/styles/figmaPalette.ts",
        },
      ],
    },
  ];

  if (isAdminAreaAvailable()) {
    sections.push({
      title: "Admin listes (dev)",
      links: [
        { label: "Listes", to: ADMIN_HOME_PATH },
        {
          label: "Édition liste",
          to: adminListEditPath(DEV_SAMPLE_LIST_ID),
        },
        { label: "Legacy /lists", to: "/lists", note: "Redirige vers /admin" },
      ],
    });
  }

  return sections;
}

/** Affichage du chemin dans la liste (pour `pathLabel` par défaut). */
export { devRouteLabel };
