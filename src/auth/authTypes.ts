import type { User, Session } from "@supabase/supabase-js";
import { isSuperAdminRole, PROFILE_ROLE_SUPER_ADMIN } from "./profileRoles";

export { PROFILE_ROLE_SUPER_ADMIN };

export type ParentProfile = {
  id: string;
  role: string;
  subscription_status: string;
  trial_started_at: string | null;
  stripe_customer_id: string | null;
  created_at: string;
};

export function isSuperAdminUser(
  user: User | null | undefined,
  profile: ParentProfile | null | undefined,
): boolean {
  if (isSuperAdminRole(profile?.role)) return true;
  const metaRole = user?.app_metadata?.role;
  return isSuperAdminRole(typeof metaRole === "string" ? metaRole : undefined);
}

export type ParentAuthState = {
  user: User | null;
  session: Session | null;
  profile: ParentProfile | null;
  loading: boolean;
};
