import { childSessionHeaders } from "../auth/childSessionStorage";
import { childApiErrorMessage } from "../pages/parent/childConstants";
import type { PlayListSummary } from "./catalog";

export type VerifyPinResponse = {
  childSessionToken: string;
  expiresAt: string;
  child: { id: string; displayName: string };
  studentProfileId: string;
};

export type PinErrorBody = {
  error?: string;
  message?: string;
  lockedUntil?: string;
  attemptsRemaining?: number;
  locked?: boolean;
};

const JSON_HEADERS: HeadersInit = { "Content-Type": "application/json" };

export function pinErrorMessage(body: PinErrorBody | null, fallback: string): string {
  if (!body) return fallback;
  if (body.error === "PIN_LOCKED" && body.lockedUntil) {
    const until = new Date(body.lockedUntil).toLocaleTimeString("fr-CH", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `Trop de tentatives. Réessaie après ${until}.`;
  }
  if (body.error === "INVALID_PIN") {
    if (body.locked) return "Trop de tentatives. Réessaie dans 15 minutes.";
    if (typeof body.attemptsRemaining === "number" && body.attemptsRemaining > 0) {
      return `PIN incorrect. ${body.attemptsRemaining} tentative${body.attemptsRemaining > 1 ? "s" : ""} restante${body.attemptsRemaining > 1 ? "s" : ""}.`;
    }
    return body.message ?? "PIN incorrect";
  }
  return childApiErrorMessage(body, fallback);
}

/** PIN seul — pas de JWT parent (foyer mémorisé sur l’appareil). */
export async function verifyChildPin(childId: string, pin: string): Promise<VerifyPinResponse> {
  const res = await fetch(`/api/child/${encodeURIComponent(childId)}/verify-pin`, {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify({ pin }),
  });
  const body = (await res.json().catch(() => null)) as PinErrorBody | VerifyPinResponse | null;
  if (!res.ok) {
    throw new Error(pinErrorMessage(body as PinErrorBody | null, `PIN (${res.status})`));
  }
  return body as VerifyPinResponse;
}

export async function fetchChildPlayListsWithChildToken(
  childSessionToken: string,
  childId: string,
): Promise<PlayListSummary[]> {
  const res = await fetch(`/api/child/${encodeURIComponent(childId)}/play-lists`, {
    headers: childSessionHeaders(childSessionToken),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(childApiErrorMessage(body, `Catalogue jeu (${res.status})`));
  }
  const data = (await res.json()) as { lists: PlayListSummary[] };
  return data.lists;
}
