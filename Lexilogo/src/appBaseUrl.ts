/** Join a path to Vite `import.meta.env.BASE_URL` (supports `base: './'`). */
export function appAssetUrl(relativePath: string): string {
  const p = relativePath.replace(/^\//, "");
  const base = import.meta.env.BASE_URL ?? "/";
  if (base === "./" || base === ".") return `./${p}`;
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return `${prefix}${p}`;
}
