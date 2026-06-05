import type { SupabaseClient } from "@supabase/supabase-js";
import type { SwipeListProgressPayload } from "../domain/progress";
import { swipeListMasteryPct } from "../domain/swipeMetrics";
import {
  calculyActivityForAnnee,
  isActiveThisWeek,
  mergeActivityTimestamps,
  type CalculyActivitySummary,
  type GameProgressRow,
} from "./calculyDashboardSummary";
import { listChildren } from "./childrenService";
import { listPlayableListsForChild } from "./childPlayListsService";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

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

type ListMetaRow = {
  id: string;
  title: string | null;
  subject: string | null;
  entries: unknown;
};

type ProgressRow = {
  student_profile_id: string;
  list_id: string;
  swipe: SwipeListProgressPayload | null;
  defi: Record<string, unknown> | null;
  updated_at: string;
};

function entryCountFromRow(row: ListMetaRow): number {
  return Array.isArray(row.entries) ? row.entries.length : 0;
}

function averageMastery(lists: ListProgressSummary[]): number | null {
  const withPct = lists.map((l) => l.masteryPct).filter((p): p is number => p !== null);
  if (withPct.length === 0) return null;
  return Math.round(withPct.reduce((sum, p) => sum + p, 0) / withPct.length);
}

function buildListSummary(
  row: ProgressRow,
  meta: ListMetaRow | undefined,
): ListProgressSummary | null {
  const hasSwipe = row.swipe !== null && row.swipe !== undefined;
  const hasDefi = row.defi !== null && row.defi !== undefined && Object.keys(row.defi).length > 0;
  if (!hasSwipe && !hasDefi) return null;

  const entryCount = meta ? entryCountFromRow(meta) : 0;
  const playedModes: ("swipe" | "defi")[] = [];
  if (hasSwipe) playedModes.push("swipe");
  if (hasDefi) playedModes.push("defi");

  return {
    listId: row.list_id,
    title: meta?.title?.trim() || "Sans titre",
    subject: meta?.subject?.trim() || "",
    entryCount,
    updatedAt: row.updated_at,
    wordsCompleted: row.swipe?.wordsCompleted ?? 0,
    masteryPct: swipeListMasteryPct(row.swipe, entryCount),
    playedModes,
  };
}

export async function getParentDashboard(
  sb: SupabaseClient,
  parentId: string,
): Promise<ParentDashboardResponse> {
  const children = await listChildren(sb, parentId);
  if (children.length === 0) return { children: [] };

  const childIds = children.map((c) => c.id);

  const { data: profileRows, error: profileError } = await sb
    .from("student_profiles")
    .select("id, child_id")
    .in("child_id", childIds);

  if (profileError) throw profileError;

  const profileByChildId = new Map<string, string>();
  for (const row of profileRows ?? []) {
    profileByChildId.set(row.child_id as string, row.id as string);
  }

  const profileIds = [...profileByChildId.values()];
  const progressByProfileId = new Map<string, ProgressRow[]>();

  if (profileIds.length > 0) {
    const { data: progressRows, error: progressError } = await sb
      .from("lexigo_progress")
      .select("student_profile_id, list_id, swipe, defi, updated_at")
      .in("student_profile_id", profileIds);

    if (progressError) throw progressError;

    for (const row of (progressRows ?? []) as ProgressRow[]) {
      const bucket = progressByProfileId.get(row.student_profile_id) ?? [];
      bucket.push(row);
      progressByProfileId.set(row.student_profile_id, bucket);
    }
  }

  const listIdSet = new Set<string>();
  for (const rows of progressByProfileId.values()) {
    for (const row of rows) listIdSet.add(row.list_id);
  }

  const listMetaById = new Map<string, ListMetaRow>();
  if (listIdSet.size > 0) {
    const { data: listRows, error: listError } = await sb
      .from("lexigo_lists")
      .select("id, title, subject, entries")
      .in("id", [...listIdSet]);

    if (listError) throw listError;
    for (const row of (listRows ?? []) as ListMetaRow[]) {
      listMetaById.set(row.id, row);
    }
  }

  let householdGameProgress: GameProgressRow[] = [];
  const { data: gameProgressRows, error: gameProgressError } = await sb
    .from("skolia_game_progress")
    .select("game_id, annee, payload, updated_at")
    .eq("user_id", parentId);

  if (gameProgressError) {
    console.warn("[dashboard] skolia_game_progress:", gameProgressError.message);
  } else {
    householdGameProgress = (gameProgressRows ?? []) as GameProgressRow[];
  }

  const summaries: ChildDashboardSummary[] = [];

  for (const child of children) {
    const available = await listPlayableListsForChild(sb, parentId, child.id);
    const studentProfileId = profileByChildId.get(child.id);
    const progressRows = studentProfileId ? (progressByProfileId.get(studentProfileId) ?? []) : [];

    const lists: ListProgressSummary[] = [];
    for (const row of progressRows) {
      const summary = buildListSummary(row, listMetaById.get(row.list_id));
      if (summary) lists.push(summary);
    }

    lists.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

    const vocabLastActivityAt =
      lists.length > 0
        ? lists.reduce((latest, l) =>
            Date.parse(l.updatedAt) > Date.parse(latest) ? l.updatedAt : latest,
          lists[0]!.updatedAt)
        : null;

    const calculy = calculyActivityForAnnee(
      householdGameProgress,
      String(child.harmos_year),
      WEEK_MS,
    );

    const lastActivityAt = mergeActivityTimestamps(vocabLastActivityAt, calculy.lastActivityAt);
    const revisedThisWeek = isActiveThisWeek(lastActivityAt, WEEK_MS);

    summaries.push({
      childId: child.id,
      displayName: child.display_name,
      harmosYear: child.harmos_year,
      isActive: child.is_active,
      availableListCount: available.lists.length,
      listsPlayedCount: lists.length,
      lastActivityAt,
      revisedThisWeek,
      averageMasteryPct: averageMastery(lists),
      lists,
      calculy,
    });
  }

  return { children: summaries };
}
