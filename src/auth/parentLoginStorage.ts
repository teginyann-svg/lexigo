import { LOCAL_STORAGE_KEYS } from "./localPlayData";

/** Identifiants parent mémorisés sur l'appareil (localStorage, non chiffré). */
export type StoredParentLogin = {
  email: string;
  password: string;
  savedAt: string;
};

const STORAGE_KEY = LOCAL_STORAGE_KEYS.parentLogin;

export function readStoredParentLogin(): StoredParentLogin | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredParentLogin>;
    if (!parsed.email || !parsed.password) return null;
    return {
      email: parsed.email,
      password: parsed.password,
      savedAt: parsed.savedAt ?? "",
    };
  } catch {
    return null;
  }
}

export function writeStoredParentLogin(email: string, password: string): void {
  try {
    const payload: StoredParentLogin = {
      email,
      password,
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // localStorage indisponible
  }
}

export function clearStoredParentLogin(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // localStorage indisponible
  }
}
