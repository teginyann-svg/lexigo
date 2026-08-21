import type { FabriqueProgressPayload } from "./fabriqueTypes";
import { emptyFabriqueProgress } from "./fabriqueGame";

const STORAGE_PREFIX = "lexigo-fabrique-progress";

function storageKey(annee: string): string {
  return `${STORAGE_PREFIX}:${annee}`;
}

function normalizePayload(value: unknown): FabriqueProgressPayload | null {
  if (!value || typeof value !== "object") return null;
  const o = value as { tables?: FabriqueProgressPayload["tables"] };
  if (typeof o.tables !== "object" || o.tables === null) return null;
  return { tables: o.tables };
}

export function loadFabriqueProgressLocal(annee: string): FabriqueProgressPayload {
  if (typeof window === "undefined") return emptyFabriqueProgress();
  try {
    const raw = window.localStorage.getItem(storageKey(annee));
    if (!raw) return emptyFabriqueProgress();
    const parsed: unknown = JSON.parse(raw);
    return normalizePayload(parsed) ?? emptyFabriqueProgress();
  } catch {
    return emptyFabriqueProgress();
  }
}

export function saveFabriqueProgressLocal(annee: string, payload: FabriqueProgressPayload): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(annee), JSON.stringify(payload));
  } catch {
    /* quota / private mode */
  }
}
