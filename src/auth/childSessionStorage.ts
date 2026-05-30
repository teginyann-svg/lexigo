import { SESSION_STORAGE_KEYS } from "./localPlayData";

const STORAGE_KEY = SESSION_STORAGE_KEYS.childSession;

export type StoredChildSession = {
  childSessionToken: string;
  childId: string;
  displayName: string;
  studentProfileId: string;
  expiresAt: string;
};

export function readStoredChildSession(): StoredChildSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredChildSession;
    if (!parsed.childSessionToken || !parsed.childId) return null;
    if (parsed.expiresAt && Date.now() > Date.parse(parsed.expiresAt)) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writeStoredChildSession(session: StoredChildSession): void {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearStoredChildSession(): void {
  sessionStorage.removeItem(STORAGE_KEY);
}

export function childSessionHeaders(token: string): HeadersInit {
  return { Authorization: `Bearer ${token}` };
}
