import type { User } from "@supabase/supabase-js";
import type { PlayAccessResponse } from "../api/progress";
import type { ParentProfile } from "./authTypes";
import { isSuperAdminUser } from "./authTypes";

const TRIAL_MS = 14 * 24 * 60 * 60 * 1000;

/** Même règles que `getPlayAccessForParent` côté serveur (sans aller au réseau). */
export function playAccessFromParentProfile(
  user: User | null | undefined,
  profile: ParentProfile | null | undefined,
): PlayAccessResponse | null {
  if (!profile) return null;

  if (isSuperAdminUser(user, profile)) {
    return { canPlay: true, reason: "super_admin" };
  }

  if (profile.subscription_status === "active") {
    return { canPlay: true };
  }

  if (profile.subscription_status === "trialing") {
    if (profile.trial_started_at) {
      const trialEndsAt = new Date(Date.parse(profile.trial_started_at) + TRIAL_MS);
      if (Date.now() < trialEndsAt.getTime()) {
        return { canPlay: true, trialEndsAt: trialEndsAt.toISOString() };
      }
      return { canPlay: false, reason: "expired_trial", trialEndsAt: trialEndsAt.toISOString() };
    }
    return { canPlay: true };
  }

  if (profile.subscription_status === "expired_trial") {
    return { canPlay: false, reason: "expired_trial" };
  }

  return { canPlay: false, reason: profile.subscription_status ?? "none" };
}
