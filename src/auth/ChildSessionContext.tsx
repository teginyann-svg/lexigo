import React from "react";
import {
  clearStoredChildSession,
  readStoredChildSession,
  writeStoredChildSession,
  type StoredChildSession,
} from "./childSessionStorage";

type ChildSessionContextValue = {
  session: StoredChildSession | null;
  setSession: (next: StoredChildSession) => void;
  clearSession: () => void;
  isSessionForChild: (childId: string) => boolean;
};

const ChildSessionContext = React.createContext<ChildSessionContextValue | null>(null);

export function ChildSessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSessionState] = React.useState<StoredChildSession | null>(() =>
    readStoredChildSession(),
  );

  const setSession = React.useCallback((next: StoredChildSession) => {
    writeStoredChildSession(next);
    setSessionState(next);
  }, []);

  const clearSession = React.useCallback(() => {
    clearStoredChildSession();
    setSessionState(null);
  }, []);

  const isSessionForChild = React.useCallback(
    (childId: string) => session?.childId === childId && Boolean(session.childSessionToken),
    [session],
  );

  const value = React.useMemo(
    () => ({ session, setSession, clearSession, isSessionForChild }),
    [session, setSession, clearSession, isSessionForChild],
  );

  return <ChildSessionContext.Provider value={value}>{children}</ChildSessionContext.Provider>;
}

export function useChildSession(): ChildSessionContextValue {
  const ctx = React.useContext(ChildSessionContext);
  if (!ctx) throw new Error("useChildSession must be used within ChildSessionProvider");
  return ctx;
}
