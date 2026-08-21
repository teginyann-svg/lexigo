import type { SupabaseClient } from "@supabase/supabase-js";
import type { ChildAvailableListsResponse, PlayListSummary } from "../domain/catalog";
import { schoolYearListIncludes } from "../domain/schoolYears";
import { ChildNotFoundError, getChildOwnedByParent, type ChildPlayProfile } from "./childrenService";

type ListRow = {
  id: string;
  title: string | null;
  description: string | null;
  subject: string | null;
  annee: string | null;
  niveau: string | null;
  entries: unknown;
};

function rowToPlayListSummary(row: ListRow): PlayListSummary {
  return {
    id: row.id,
    title: row.title ?? "",
    description: row.description ?? "",
    subject: row.subject ?? "",
    annee: row.annee ?? "",
    niveau: row.niveau ?? "",
    entryCount: Array.isArray(row.entries) ? row.entries.length : 0,
  };
}

/** Listes jouables pour un profil enfant (catalogue auto-filtré). */
export async function listPlayableLists(
  sb: SupabaseClient,
  profile: Pick<ChildPlayProfile, "harmos_year" | "languages">,
): Promise<PlayListSummary[]> {
  if (profile.languages.length === 0) return [];

  const { data, error } = await sb
    .from("lexigo_lists")
    .select("id, title, description, subject, annee, niveau, entries")
    .eq("published", true)
    .eq("is_platform_catalog", true)
    .in("subject", profile.languages)
    .order("subject", { ascending: true })
    .order("title", { ascending: true });

  if (error) throw error;
  const childYear = String(profile.harmos_year);
  return ((data ?? []) as ListRow[])
    .filter((row) => schoolYearListIncludes(row.annee ?? "", childYear))
    .map(rowToPlayListSummary);
}

export class ChildInactiveError extends Error {
  constructor() {
    super("Profil enfant désactivé");
    this.name = "ChildInactiveError";
  }
}

export async function listPlayableListsForChild(
  sb: SupabaseClient,
  parentId: string,
  childId: string,
  options?: { requireActive?: boolean },
): Promise<ChildAvailableListsResponse> {
  const child = await getChildOwnedByParent(sb, parentId, childId);
  if (options?.requireActive && !child.is_active) {
    throw new ChildInactiveError();
  }

  const lists = await listPlayableLists(sb, child);

  return {
    childId: child.id,
    displayName: child.display_name,
    harmosYear: child.harmos_year,
    languages: child.languages,
    lists,
  };
}

export async function listPlayableListsForChildSession(
  sb: SupabaseClient,
  session: { childId: string; parentId: string },
): Promise<PlayListSummary[]> {
  const child = await getChildOwnedByParent(sb, session.parentId, session.childId);
  if (!child.is_active) throw new ChildInactiveError();
  return listPlayableLists(sb, child);
}
