import type { FuseeProgressPayload } from "./fuseeTypes";

const cache = new Map<string, FuseeProgressPayload>();

export function fuseeProgressCacheKey(userId: string, annee: string): string {
  return `${userId}:${annee}`;
}

export function getCachedFuseeProgress(
  userId: string,
  annee: string,
): FuseeProgressPayload | undefined {
  return cache.get(fuseeProgressCacheKey(userId, annee));
}

export function setCachedFuseeProgress(
  userId: string,
  annee: string,
  payload: FuseeProgressPayload,
): void {
  cache.set(fuseeProgressCacheKey(userId, annee), payload);
}
