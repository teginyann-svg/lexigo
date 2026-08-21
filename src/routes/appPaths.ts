import { isGameOnlyBuild } from "../appMode";

export const USER_HOME_PATH = "/";

export const ADMIN_HOME_PATH = "/admin";

/** Espace parent (MVP) */
export const PARENT_APP_PATH = "/app";
export const PARENT_SUBSCRIBE_PATH = "/app/subscribe";
export const PARENT_CHILDREN_PATH = "/app/children";
export const PARENT_CHILDREN_NEW_PATH = "/app/children/new";
export const PARENT_LOGIN_PATH = "/login";
export const PARENT_SIGNUP_PATH = "/signup";
export const PARENT_FORGOT_PASSWORD_PATH = "/login/forgot";
export const PARENT_RESET_PASSWORD_PATH = "/login/reset-password";

/** Parcours enfant (PIN → jeu) */
export const CHILD_SELECT_PATH = "/child";

export function childPinPath(childId: string): string {
  return `/child/${encodeURIComponent(childId)}/pin`;
}

export function childPlayPath(childId: string): string {
  return `/child/${encodeURIComponent(childId)}/play`;
}

export function adminListEditPath(listId: string): string {
  return `/admin/list/${encodeURIComponent(listId)}/edit`;
}

export function isAdminPath(pathname: string): boolean {
  return pathname === ADMIN_HOME_PATH || pathname.startsWith(`${ADMIN_HOME_PATH}/`);
}

/** Routes admin + menu avatar (build complet, ou jeu seul en dev). */
export function isAdminAreaAvailable(): boolean {
  return !isGameOnlyBuild() || import.meta.env.DEV;
}
