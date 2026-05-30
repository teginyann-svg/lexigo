import { childSessionHeaders } from "../auth/childSessionStorage";
import type { SwipeListProgress } from "../pages/play/swipe/swipeProgress";

export type PlayAccessResponse = {
  canPlay: boolean;
  reason?: string;
  trialEndsAt?: string;
};

export type PlayProgressResponse = {
  listId: string;
  swipe: SwipeListProgress | null;
  defi: Record<string, unknown> | null;
  updatedAt: string | null;
};

export class PlayForbiddenError extends Error {
  readonly access: PlayAccessResponse;

  constructor(access: PlayAccessResponse) {
    super("Essai terminé ou abonnement requis");
    this.name = "PlayForbiddenError";
    this.access = access;
  }
}

type PlayErrorBody = {
  error?: string;
  message?: string;
  reason?: string;
  trialEndsAt?: string;
};

async function parseJson<T>(res: Response): Promise<T | null> {
  return (await res.json().catch(() => null)) as T | null;
}

export async function fetchPlayAccess(childSessionToken: string): Promise<PlayAccessResponse> {
  const res = await fetch("/api/play/access", {
    headers: childSessionHeaders(childSessionToken),
  });
  const body = await parseJson<PlayAccessResponse & PlayErrorBody>(res);
  if (!res.ok) {
    throw new Error(body?.message ?? `Accès jeu (${res.status})`);
  }
  return body ?? { canPlay: false, reason: "unknown" };
}

export async function fetchPlayProgress(
  childSessionToken: string,
  listId: string,
): Promise<PlayProgressResponse> {
  const res = await fetch(
    `/api/play/progress?${new URLSearchParams({ listId })}`,
    { headers: childSessionHeaders(childSessionToken) },
  );
  const body = await parseJson<PlayProgressResponse & PlayErrorBody>(res);
  if (res.status === 403 && body?.error === "PLAY_FORBIDDEN") {
    throw new PlayForbiddenError({
      canPlay: false,
      reason: body.reason,
      trialEndsAt: body.trialEndsAt,
    });
  }
  if (!res.ok) {
    throw new Error(body?.message ?? `Progression (${res.status})`);
  }
  return body as PlayProgressResponse;
}

export async function putPlayProgress(
  childSessionToken: string,
  listId: string,
  payload: { swipe?: SwipeListProgress; defi?: Record<string, unknown> },
): Promise<PlayProgressResponse> {
  const res = await fetch(
    `/api/play/progress?${new URLSearchParams({ listId })}`,
    {
      method: "PUT",
      headers: { ...childSessionHeaders(childSessionToken), "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
  const body = await parseJson<PlayProgressResponse & PlayErrorBody>(res);
  if (res.status === 403 && body?.error === "PLAY_FORBIDDEN") {
    throw new PlayForbiddenError({
      canPlay: false,
      reason: body.reason,
      trialEndsAt: body.trialEndsAt,
    });
  }
  if (!res.ok) {
    throw new Error(body?.message ?? `Sauvegarde progression (${res.status})`);
  }
  return body as PlayProgressResponse;
}
