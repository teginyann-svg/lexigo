import type { SupabaseClient } from "@supabase/supabase-js";
import {
  type ChildSummaryRow,
  type CreateChildInput,
  type PatchChildInput,
  childSummarySelect,
  MAX_ACTIVE_CHILDREN,
} from "../domain/child";
import { hashChildPin } from "../lib/childPin";
import { startParentTrialIfNeeded } from "./parentTrial";

export class ChildLimitError extends Error {
  constructor() {
    super("Limite de 3 enfants actifs atteinte");
    this.name = "ChildLimitError";
  }
}

export class ChildNotFoundError extends Error {
  constructor() {
    super("Enfant introuvable");
    this.name = "ChildNotFoundError";
  }
}

export type ChildPlayProfile = {
  id: string;
  display_name: string;
  harmos_year: number;
  languages: string[];
  is_active: boolean;
};

export async function getChildOwnedByParent(
  sb: SupabaseClient,
  parentId: string,
  childId: string,
): Promise<ChildPlayProfile> {
  const { data, error } = await sb
    .from("children")
    .select("id, display_name, harmos_year, languages, is_active")
    .eq("id", childId)
    .eq("parent_id", parentId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new ChildNotFoundError();
  return data as ChildPlayProfile;
}

async function countActiveChildren(sb: SupabaseClient, parentId: string): Promise<number> {
  const { count, error } = await sb
    .from("children")
    .select("id", { count: "exact", head: true })
    .eq("parent_id", parentId)
    .eq("is_active", true);

  if (error) throw error;
  return count ?? 0;
}

export async function listChildren(sb: SupabaseClient, parentId: string): Promise<ChildSummaryRow[]> {
  const { data, error } = await sb
    .from("children")
    .select(childSummarySelect)
    .eq("parent_id", parentId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as ChildSummaryRow[];
}

export async function createChild(
  sb: SupabaseClient,
  parentId: string,
  input: CreateChildInput,
): Promise<ChildSummaryRow> {
  const activeCount = await countActiveChildren(sb, parentId);
  if (activeCount >= MAX_ACTIVE_CHILDREN) {
    throw new ChildLimitError();
  }

  const { pin_hash, pin_salt } = hashChildPin(input.pin);

  const { data, error } = await sb
    .from("children")
    .insert({
      parent_id: parentId,
      display_name: input.display_name,
      harmos_year: input.harmos_year,
      languages: input.languages,
      pin_hash,
      pin_salt,
      is_active: true,
    })
    .select(childSummarySelect)
    .single();

  if (error) throw error;

  await startParentTrialIfNeeded(sb, parentId);

  return data as ChildSummaryRow;
}

export async function patchChild(
  sb: SupabaseClient,
  parentId: string,
  childId: string,
  input: PatchChildInput,
): Promise<ChildSummaryRow> {
  const { data: existing, error: fetchError } = await sb
    .from("children")
    .select("id, is_active")
    .eq("id", childId)
    .eq("parent_id", parentId)
    .maybeSingle();

  if (fetchError) throw fetchError;
  if (!existing) throw new ChildNotFoundError();

  if (input.is_active === true && !existing.is_active) {
    const activeCount = await countActiveChildren(sb, parentId);
    if (activeCount >= MAX_ACTIVE_CHILDREN) {
      throw new ChildLimitError();
    }
  }

  const updates: Record<string, unknown> = {};
  if (input.display_name !== undefined) updates.display_name = input.display_name;
  if (input.harmos_year !== undefined) updates.harmos_year = input.harmos_year;
  if (input.languages !== undefined) updates.languages = input.languages;
  if (input.is_active !== undefined) updates.is_active = input.is_active;

  if (input.pin !== undefined) {
    const { pin_hash, pin_salt } = hashChildPin(input.pin);
    updates.pin_hash = pin_hash;
    updates.pin_salt = pin_salt;
    updates.pin_failed_attempts = 0;
    updates.pin_locked_until = null;
  }

  if (Object.keys(updates).length === 0) {
    const { data, error } = await sb
      .from("children")
      .select(childSummarySelect)
      .eq("id", childId)
      .eq("parent_id", parentId)
      .single();
    if (error) throw error;
    return data as ChildSummaryRow;
  }

  const { data, error } = await sb
    .from("children")
    .update(updates)
    .eq("id", childId)
    .eq("parent_id", parentId)
    .select(childSummarySelect)
    .single();

  if (error) throw error;
  return data as ChildSummaryRow;
}
