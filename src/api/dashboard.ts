import type { Session } from "@supabase/supabase-js";

export type ListProgressSummary = {
  listId: string;
  title: string;
  subject: string;
  entryCount: number;
  updatedAt: string;
  wordsCompleted: number;
  masteryPct: number | null;
  playedModes: ("swipe" | "defi")[];
};

export type CalculyGameActivity = {
  gameId: string;
  label: string;
  detail: string;
  updatedAt: string | null;
};

export type CalculyActivitySummary = {
  lastActivityAt: string | null;
  activeThisWeek: boolean;
  games: CalculyGameActivity[];
};

export type ChildDashboardSummary = {
  childId: string;
  displayName: string;
  harmosYear: number;
  isActive: boolean;
  availableListCount: number;
  listsPlayedCount: number;
  lastActivityAt: string | null;
  revisedThisWeek: boolean;
  averageMasteryPct: number | null;
  lists: ListProgressSummary[];
  calculy: CalculyActivitySummary;
};

export type ParentDashboardResponse = {
  children: ChildDashboardSummary[];
};

function authHeaders(session: Session | null): HeadersInit {
  const token = session?.access_token;
  if (!token) throw new Error("Non connecté");
  return { Authorization: `Bearer ${token}` };
}

export async function fetchParentDashboard(
  session: Session | null,
): Promise<ParentDashboardResponse> {
  const res = await fetch("/api/me/dashboard", { headers: authHeaders(session) });
  if (!res.ok) throw new Error(`GET /api/me/dashboard ${res.status}`);
  return res.json() as Promise<ParentDashboardResponse>;
}
