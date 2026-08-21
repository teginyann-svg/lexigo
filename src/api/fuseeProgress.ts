import type { Session } from "@supabase/supabase-js";
import type { FuseeProgressPayload } from "../math/fusee/fuseeTypes";

export type FuseeProgressResponse = {
  gameId: string;
  annee: string;
  payload: FuseeProgressPayload;
  updatedAt: string | null;
};

function authHeaders(session: Session): HeadersInit {
  return {
    Authorization: `Bearer ${session.access_token}`,
    "Content-Type": "application/json",
  };
}

const emptyPayload = (): FuseeProgressPayload => ({
  levelsCompleted: [],
  bestScores: {},
  lastLevel: null,
  weakFacts: [],
});

export async function fetchFuseeProgress(
  session: Session,
  annee: string,
): Promise<FuseeProgressResponse> {
  const res = await fetch(
    `/api/me/games/fusee/progress?${new URLSearchParams({ annee })}`,
    { headers: authHeaders(session) },
  );
  const body = (await res.json().catch(() => null)) as FuseeProgressResponse | { message?: string } | null;
  if (!res.ok) {
    throw new Error((body as { message?: string } | null)?.message ?? `Progression (${res.status})`);
  }
  return {
    ...(body as FuseeProgressResponse),
    payload: (body as FuseeProgressResponse).payload ?? emptyPayload(),
  };
}

export async function putFuseeProgress(
  session: Session,
  annee: string,
  payload: FuseeProgressPayload,
): Promise<FuseeProgressResponse> {
  const res = await fetch(
    `/api/me/games/fusee/progress?${new URLSearchParams({ annee })}`,
    {
      method: "PUT",
      headers: authHeaders(session),
      body: JSON.stringify({ payload }),
    },
  );
  const body = (await res.json().catch(() => null)) as FuseeProgressResponse | { message?: string } | null;
  if (!res.ok) {
    throw new Error((body as { message?: string } | null)?.message ?? `Sauvegarde (${res.status})`);
  }
  return body as FuseeProgressResponse;
}
