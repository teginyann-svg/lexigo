import React from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabaseClient } from "../lib/supabaseClient";
import type { ParentProfile } from "./authTypes";

type ParentAuthContextValue = {
  user: User | null;
  session: Session | null;
  profile: ParentProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string) => Promise<{ error: Error | null; needsEmailConfirm: boolean }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const ParentAuthContext = React.createContext<ParentAuthContextValue | null>(null);

async function fetchProfile(userId: string): Promise<ParentProfile | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { data, error } = await sb.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) {
    console.warn("[lexigo] profiles fetch:", error.message);
    return null;
  }
  return data as ParentProfile | null;
}

export function ParentAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [session, setSession] = React.useState<Session | null>(null);
  const [profile, setProfile] = React.useState<ParentProfile | null>(null);
  const [loading, setLoading] = React.useState(true);

  const applySession = React.useCallback(async (next: Session | null) => {
    setSession(next);
    const nextUser = next?.user ?? null;
    setUser(nextUser);
    if (nextUser) {
      setProfile(await fetchProfile(nextUser.id));
    } else {
      setProfile(null);
    }
  }, []);

  React.useEffect(() => {
    const sb = getSupabaseClient();
    if (!sb) {
      setLoading(false);
      return;
    }

    let mounted = true;

    void (async () => {
      const { data } = await sb.auth.getSession();
      if (!mounted) return;
      await applySession(data.session);
      setLoading(false);
    })();

    const { data: sub } = sb.auth.onAuthStateChange((_event, nextSession) => {
      void applySession(nextSession);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [applySession]);

  const signIn = React.useCallback(async (email: string, password: string) => {
    const sb = getSupabaseClient();
    if (!sb) return { error: new Error("Supabase non configuré") };
    const { error } = await sb.auth.signInWithPassword({ email, password });
    return { error: error ?? null };
  }, []);

  const signUp = React.useCallback(async (email: string, password: string) => {
    const sb = getSupabaseClient();
    if (!sb) return { error: new Error("Supabase non configuré"), needsEmailConfirm: false };
    const { data, error } = await sb.auth.signUp({ email, password });
    const needsEmailConfirm = Boolean(data.user && !data.session);
    return { error: error ?? null, needsEmailConfirm };
  }, []);

  const signOut = React.useCallback(async () => {
    const sb = getSupabaseClient();
    if (!sb) return;
    await sb.auth.signOut();
  }, []);

  const refreshProfile = React.useCallback(async () => {
    if (!user) return;
    setProfile(await fetchProfile(user.id));
  }, [user]);

  const value = React.useMemo(
    () => ({
      user,
      session,
      profile,
      loading,
      signIn,
      signUp,
      signOut,
      refreshProfile,
    }),
    [user, session, profile, loading, signIn, signUp, signOut, refreshProfile],
  );

  return <ParentAuthContext.Provider value={value}>{children}</ParentAuthContext.Provider>;
}

export function useParentAuth(): ParentAuthContextValue {
  const ctx = React.useContext(ParentAuthContext);
  if (!ctx) throw new Error("useParentAuth must be used within ParentAuthProvider");
  return ctx;
}
