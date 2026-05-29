import type { User, Session } from "@supabase/supabase-js";

export type ParentProfile = {
  id: string;
  role: string;
  subscription_status: string;
  trial_started_at: string | null;
  stripe_customer_id: string | null;
  created_at: string;
};

export type ParentAuthState = {
  user: User | null;
  session: Session | null;
  profile: ParentProfile | null;
  loading: boolean;
};
