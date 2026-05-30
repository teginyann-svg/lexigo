import React from "react";
import { fetchPlayAccessParent } from "../api/billing";
import { fetchPlayAccess, type PlayAccessResponse } from "../api/progress";
import { useChildSession } from "../auth/ChildSessionContext";
import { useParentAuth } from "../auth/ParentAuthContext";

type PlayAccessState = {
  loading: boolean;
  access: PlayAccessResponse | null;
  error: string | null;
};

const guestAccess: PlayAccessResponse = { canPlay: true };

/** Droits de jeu (essai / abonnement) pour session enfant, parent connecté, ou invité. */
export function usePlayAccess(): PlayAccessState & { canPlay: boolean } {
  const { session: childSession } = useChildSession();
  const { session: parentSession } = useParentAuth();
  const [state, setState] = React.useState<PlayAccessState>({
    loading: true,
    access: null,
    error: null,
  });

  React.useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        if (childSession?.childSessionToken) {
          const access = await fetchPlayAccess(childSession.childSessionToken);
          if (!cancelled) setState({ loading: false, access, error: null });
          return;
        }
        if (parentSession) {
          const access = await fetchPlayAccessParent(parentSession);
          if (!cancelled) setState({ loading: false, access, error: null });
          return;
        }
        if (!cancelled) setState({ loading: false, access: guestAccess, error: null });
      } catch (e) {
        if (!cancelled) {
          setState({
            loading: false,
            access: { canPlay: false, reason: "access_check_failed" },
            error: e instanceof Error ? e.message : String(e),
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [childSession?.childSessionToken, parentSession]);

  const canPlay = state.access?.canPlay ?? !state.loading;

  return { ...state, canPlay };
}
