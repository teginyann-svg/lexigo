import { LOCAL_STORAGE_KEYS } from "./localPlayData";

export type HouseholdChild = {
  id: string;
  display_name: string;
  harmos_year: number;
  languages: string[];
};

export type StoredHousehold = {
  parentId: string;
  children: HouseholdChild[];
  cachedAt: string;
  /** @deprecated Ancien TTL 30 j — ignoré ; le foyer reste jusqu’à reset manuel ou resync parent. */
  expiresAt?: string;
};

const STORAGE_KEY = LOCAL_STORAGE_KEYS.household;

export function readHousehold(): StoredHousehold | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredHousehold;
    if (!parsed.parentId || !Array.isArray(parsed.children)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeHousehold(household: StoredHousehold): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(household));
}

export function clearHousehold(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function getActiveHouseholdChildren(): HouseholdChild[] {
  return readHousehold()?.children ?? [];
}

export function isChildInHousehold(childId: string): boolean {
  return getActiveHouseholdChildren().some((c) => c.id === childId);
}

export function findHouseholdChild(childId: string): HouseholdChild | undefined {
  return getActiveHouseholdChildren().find((c) => c.id === childId);
}

export function buildHousehold(
  parentId: string,
  children: HouseholdChild[],
): StoredHousehold {
  return {
    parentId,
    children,
    cachedAt: new Date().toISOString(),
  };
}
