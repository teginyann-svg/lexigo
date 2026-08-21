import type { To } from "react-router-dom";
import { isHashRouterBuild } from "../appMode";

/** Path + optional search for display (no hash prefix). */
export function devRouteLabel(to: To): string {
  if (typeof to === "string") return to;
  const pathname = to.pathname ?? "/";
  const search =
    typeof to.search === "string"
      ? to.search
      : to.search
        ? `?${new URLSearchParams(to.search as Record<string, string>).toString()}`
        : "";
  return `${pathname}${search}`;
}

/** Full URL for « Nouvel onglet » (hash router–safe). */
export function devExternalHref(to: To): string {
  const path = devRouteLabel(to);
  if (!isHashRouterBuild()) {
    return new URL(path, window.location.origin).href;
  }
  const url = new URL(window.location.href);
  url.hash = path.startsWith("#") ? path : `#${path}`;
  return url.href;
}
