import type { Session } from "@supabase/supabase-js";
import { childApiErrorMessage } from "../pages/parent/childConstants";

export type MeResponse = {
  user: { id: string; email?: string };
  profile: {
    id: string;
    role: string;
    subscription_status: string;
    trial_started_at: string | null;
  };
};

export type ChildSummary = {
  id: string;
  display_name: string;
  harmos_year: number;
  languages: string[];
  is_active: boolean;
  created_at: string;
};

export type CreateChildPayload = {
  display_name: string;
  harmos_year: number;
  languages: string[];
  pin: string;
};

export type PatchChildPayload = {
  display_name?: string;
  harmos_year?: number;
  languages?: string[];
  pin?: string;
  is_active?: boolean;
};

function authHeaders(session: Session | null): HeadersInit {
  const token = session?.access_token;
  if (!token) throw new Error("Non connecté");
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

async function parseError(res: Response, fallback: string): Promise<Error> {
  const body = await res.json().catch(() => null);
  return new Error(childApiErrorMessage(body, fallback));
}

export async function fetchMe(session: Session | null): Promise<MeResponse> {
  const res = await fetch("/api/me", { headers: authHeaders(session) });
  if (!res.ok) throw new Error(`GET /api/me ${res.status}`);
  return res.json() as Promise<MeResponse>;
}

export async function fetchMyChildren(session: Session | null): Promise<ChildSummary[]> {
  const res = await fetch("/api/me/children", { headers: authHeaders(session) });
  if (!res.ok) throw new Error(`GET /api/me/children ${res.status}`);
  return res.json() as Promise<ChildSummary[]>;
}

export async function createChild(
  session: Session | null,
  payload: CreateChildPayload,
): Promise<ChildSummary> {
  const res = await fetch("/api/me/children", {
    method: "POST",
    headers: authHeaders(session),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw await parseError(res, `Création enfant (${res.status})`);
  return res.json() as Promise<ChildSummary>;
}

export async function patchChild(
  session: Session | null,
  childId: string,
  payload: PatchChildPayload,
): Promise<ChildSummary> {
  const res = await fetch(`/api/me/children/${encodeURIComponent(childId)}`, {
    method: "PATCH",
    headers: authHeaders(session),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw await parseError(res, `Mise à jour enfant (${res.status})`);
  return res.json() as Promise<ChildSummary>;
}
