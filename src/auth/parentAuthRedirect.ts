import { isHashRouterBuild } from "../appMode";

/** URL absolue pour les emails Supabase (réinitialisation, confirmation). */
export function getParentAuthRedirectUrl(appPath: string): string {
  const path = appPath.startsWith("/") ? appPath : `/${appPath}`;
  const { origin, pathname } = window.location;

  if (isHashRouterBuild()) {
    const docPath = pathname.endsWith("/") ? pathname : pathname.replace(/\/[^/]*$/, "/") || "/";
    return `${origin}${docPath}#${path}`;
  }

  return `${origin}${path}`;
}
