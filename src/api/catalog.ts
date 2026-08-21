import type { Session } from "@supabase/supabase-js";
import { childApiErrorMessage } from "../pages/parent/childConstants";

export type PlayListSummary = {
  id: string;
  title: string;
  description: string;
  subject: string;
  annee: string;
  niveau: string;
  entryCount: number;
};

export type ChildAvailableListsResponse = {
  childId: string;
  displayName: string;
  harmosYear: number;
  languages: string[];
  lists: PlayListSummary[];
};

function authHeaders(session: Session | null): HeadersInit {
  const token = session?.access_token;
  if (!token) throw new Error("Non connecté");
  return { Authorization: `Bearer ${token}` };
}

async function parseError(res: Response, fallback: string): Promise<Error> {
  const body = await res.json().catch(() => null);
  return new Error(childApiErrorMessage(body, fallback));
}

/** Catalogue auto-filtré (lecture seule parent). */
export async function fetchChildAvailableLists(
  session: Session | null,
  childId: string,
): Promise<ChildAvailableListsResponse> {
  const res = await fetch(`/api/me/children/${encodeURIComponent(childId)}/available-lists`, {
    headers: authHeaders(session),
  });
  if (!res.ok) throw await parseError(res, `Listes disponibles (${res.status})`);
  return res.json() as Promise<ChildAvailableListsResponse>;
}

/** Listes jouables (parcours enfant — profil actif requis). */
export async function fetchChildPlayLists(
  session: Session | null,
  childId: string,
): Promise<PlayListSummary[]> {
  const res = await fetch(`/api/child/${encodeURIComponent(childId)}/play-lists`, {
    headers: authHeaders(session),
  });
  if (!res.ok) throw await parseError(res, `Catalogue jeu (${res.status})`);
  const body = (await res.json()) as { lists: PlayListSummary[] };
  return body.lists;
}
