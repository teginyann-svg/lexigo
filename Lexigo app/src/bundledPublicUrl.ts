import { appAssetUrl } from "./appBaseUrl";

/**
 * URL absolue d’un fichier copié depuis `public/` vers `dist/`, valable même si la **page HTML**
 * (ex. WordPress) n’est pas au même chemin que les bundles `dist/assets/*.js`.
 *
 * - **Dev** : chemins Vite habituels (`appAssetUrl`).
 * - **Prod** : `new URL(..., import.meta.url)` depuis **ce** module (toujours sous `assets/`).
 */
export function bundledPublicUrl(pathFromDistRoot: string): string {
  const p = pathFromDistRoot.replace(/^\//, "");
  if (import.meta.env.DEV) return appAssetUrl(p);

  /* Fichiers à la racine `dist/play/` (résumé, pictos défi, etc.) */
  if (p.startsWith("play/") && !p.startsWith("assets/")) {
    return new URL(/* @vite-ignore */ `../${p}`, import.meta.url).href;
  }
  /* Fichiers sous `dist/assets/…` (menu, fonds, pictos jeu dans `public/assets/`) */
  if (p.startsWith("assets/")) {
    const rest = p.slice("assets/".length);
    return new URL(/* @vite-ignore */ `./${rest}`, import.meta.url).href;
  }
  return appAssetUrl(p);
}
