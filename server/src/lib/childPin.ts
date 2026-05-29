import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LEN = 64;

/** Hash PIN enfant (scrypt + sel dédié — jamais stocker le PIN en clair). */
export function hashChildPin(pin: string): { pin_hash: string; pin_salt: string } {
  const pin_salt = randomBytes(16).toString("hex");
  const pin_hash = scryptSync(pin, pin_salt, KEY_LEN).toString("hex");
  return { pin_hash, pin_salt };
}

/** Vérification PIN (étape 6 — parcours enfant). */
export function verifyChildPin(pin: string, pin_hash: string, pin_salt: string): boolean {
  const derived = scryptSync(pin, pin_salt, KEY_LEN);
  const expected = Buffer.from(pin_hash, "hex");
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}
