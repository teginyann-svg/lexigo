import type { Session } from "@supabase/supabase-js";
import type { FabriqueProgressPayload } from "../math/fabrique/fabriqueTypes";

export type FabriqueProgressResponse = {
  gameId: string;
  annee: string;
  payload: FabriqueProgressPayload;
  updatedAt: string | null;
};

function authHeaders(session: Session): HeadersInit {
  return {
    Authorization: `Bearer ${session.access_token}`,
    "Content-Type": "application/json",
  };
}

const emptyPayload = (): FabriqueProgressPayload => ({
  tables: {},
});

export async function fetchFabriqueProgress(
  session: Session,
  annee: string,
): Promise<FabriqueProgressResponse> {
  const res = await fetch(
    `/api/me/games/fabrique/progress?${new URLSearchParams({ annee })}`,
    { headers: authHeaders(session) },
  );
  const body = (await res.json().catch(() => null)) as FabriqueProgressResponse | { message?: string } | null;
  if (!res.ok) {
    throw new Error((body as { message?: string } | null)?.message ?? `Progression (${res.status})`);
  }
  return {
    ...(body as FabriqueProgressResponse),
    payload: (body as FabriqueProgressResponse).payload ?? emptyPayload(),
  };
}

export async function putFabriqueProgress(
  session: Session,
  annee: string,
  payload: FabriqueProgressPayload,
): Promise<FabriqueProgressResponse> {
  const res = await fetch(
    `/api/me/games/fabrique/progress?${new URLSearchParams({ annee })}`,
    {
      method: "PUT",
      headers: authHeaders(session),
      body: JSON.stringify({ payload }),
    },
  );
  const body = (await res.json().catch(() => null)) as FabriqueProgressResponse | { message?: string } | null;
  if (!res.ok) {
    throw new Error((body as { message?: string } | null)?.message ?? `Sauvegarde (${res.status})`);
  }
  return body as FabriqueProgressResponse;
}
