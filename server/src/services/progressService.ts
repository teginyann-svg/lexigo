import type { SupabaseClient } from "@supabase/supabase-js";
import { isSuperAdminRole } from "../lib/profileRoles";
import type { SwipeListProgressPayload } from "../domain/progress";

export type PlayProgressRow = {
  swipe: SwipeListProgressPayload | null;
  defi: Record<string, unknown> | null;
  updatedAt: string;
};

export async function getPlayProgress(
  sb: SupabaseClient,
  studentProfileId: string,
  listId: string,
): Promise<PlayProgressRow | null> {
  const { data, error } = await sb
    .from("lexigo_progress")
    .select("swipe, defi, updated_at")
    .eq("student_profile_id", studentProfileId)
    .eq("list_id", listId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return {
    swipe: (data.swipe as SwipeListProgressPayload | null) ?? null,
    defi: (data.defi as Record<string, unknown> | null) ?? null,
    updatedAt: data.updated_at,
  };
}

export async function upsertPlayProgress(
  sb: SupabaseClient,
  studentProfileId: string,
  listId: string,
  patch: { swipe?: SwipeListProgressPayload; defi?: Record<string, unknown> },
): Promise<PlayProgressRow> {
  const existing = await getPlayProgress(sb, studentProfileId, listId);
  const swipe = patch.swipe !== undefined ? patch.swipe : (existing?.swipe ?? null);
  const defi = patch.defi !== undefined ? patch.defi : (existing?.defi ?? null);

  const { data, error } = await sb
    .from("lexigo_progress")
    .upsert(
      {
        student_profile_id: studentProfileId,
        list_id: listId,
        swipe,
        defi,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "student_profile_id,list_id" },
    )
    .select("swipe, defi, updated_at")
    .single();

  if (error) throw new Error(error.message);

  return {
    swipe: (data.swipe as SwipeListProgressPayload | null) ?? null,
    defi: (data.defi as Record<string, unknown> | null) ?? null,
    updatedAt: data.updated_at,
  };
}

const TRIAL_DAYS = 14;

export type PlayAccessResult = {
  canPlay: boolean;
  reason?: string;
  trialEndsAt?: string;
};

/** Option C — essai 14 j puis paywall (étape 8 affinera Stripe). */
export async function getPlayAccessForParent(
  sb: SupabaseClient,
  parentId: string,
): Promise<PlayAccessResult> {
  const { data, error } = await sb
    .from("profiles")
    .select("subscription_status, trial_started_at, role")
    .eq("id", parentId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return { canPlay: false, reason: "profile_not_found" };

  if (isSuperAdminRole(data.role)) {
    return { canPlay: true, reason: "super_admin" };
  }

  if (data.subscription_status === "active") {
    return { canPlay: true };
  }

  if (data.subscription_status === "trialing") {
    if (data.trial_started_at) {
      const trialStart = Date.parse(data.trial_started_at);
      const trialEndsAt = new Date(trialStart + TRIAL_DAYS * 24 * 60 * 60 * 1000);
      if (Date.now() < trialEndsAt.getTime()) {
        return { canPlay: true, trialEndsAt: trialEndsAt.toISOString() };
      }
      return { canPlay: false, reason: "expired_trial", trialEndsAt: trialEndsAt.toISOString() };
    }
    // Essai géré par Stripe (webhook met à jour le statut à la fin).
    return { canPlay: true };
  }

  if (data.subscription_status === "expired_trial") {
    return { canPlay: false, reason: "expired_trial" };
  }

  return { canPlay: false, reason: data.subscription_status ?? "none" };
}
