function viteTruthyFlag(v: string | undefined): boolean {
  if (v === undefined || v === "") return false;
  const s = String(v).trim().toLowerCase();
  return s === "1" || s === "true" || s === "yes" || s === "on";
}

/** Static / jeu seul : pas d’écran listes ni édition (voir `VITE_GAME_ONLY` au build). */
export function isGameOnlyBuild(): boolean {
  return viteTruthyFlag(import.meta.env.VITE_GAME_ONLY);
}

/**
 * Routes dans le fragment (`/#/play/…`) au lieu du chemin (`/play/…`).
 * - **Production** (`vite build`) : **HashRouter par défaut** (WordPress / statique sans réécriture SPA).
 * - **`VITE_USE_HISTORY_ROUTER=1`** : forcer **BrowserRouter** (Netlify / nginx avec fallback `index.html`).
 * - **`VITE_USE_HASH_ROUTER=1`** : forcer le hash (redondant en prod ; utile si tu overrides le défaut).
 * - **Dev** (`vite`) : toujours **BrowserRouter** sauf si `VITE_USE_HASH_ROUTER` est activé pour tester le hash.
 */
export function isHashRouterBuild(): boolean {
  if (viteTruthyFlag(import.meta.env.VITE_USE_HISTORY_ROUTER)) return false;
  if (viteTruthyFlag(import.meta.env.VITE_USE_HASH_ROUTER)) return true;
  return Boolean(import.meta.env.PROD);
}
