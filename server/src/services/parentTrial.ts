import type { SupabaseClient } from "@supabase/supabase-js";

/** Démarre l’essai 14 jours au premier enfant (si pas déjà commencé). */
export async function startParentTrialIfNeeded(sb: SupabaseClient, parentId: string): Promise<boolean> {
  const { data, error } = await sb
    .from("profiles")
    .select("trial_started_at, subscription_status")
    .eq("id", parentId)
    .maybeSingle();

  if (error) throw error;
  if (!data || data.trial_started_at) return false;

  const updates: { trial_started_at: string; subscription_status?: string } = {
    trial_started_at: new Date().toISOString(),
  };
  if (data.subscription_status === "none") {
    updates.subscription_status = "trialing";
  }

  const { error: updateError } = await sb.from("profiles").update(updates).eq("id", parentId);
  if (updateError) throw updateError;
  return true;
}
