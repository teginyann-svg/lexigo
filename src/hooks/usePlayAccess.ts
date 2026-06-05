import React from "react";
import { fetchPlayAccessParent } from "../api/billing";
import { fetchPlayAccess, type PlayAccessResponse } from "../api/progress";
import { playAccessFromParentProfile } from "../auth/playAccessFromProfile";
import { useChildSession } from "../auth/ChildSessionContext";
import { useParentAuth } from "../auth/ParentAuthContext";

type PlayAccessState = {
  loading: boolean;
  access: PlayAccessResponse | null;
  error: string | null;
};

const guestAccess: PlayAccessResponse = { canPlay: true };

function initialPlayAccessState(
  childToken: string | undefined,
  parentSession: ReturnType<typeof useParentAuth>["session"],
  user: ReturnType<typeof useParentAuth>["user"],
  profile: ReturnType<typeof useParentAuth>["profile"],
): PlayAccessState {
  if (childToken) return { loading: true, access: null, error: null };
  if (!parentSession) return { loading: false, access: guestAccess, error: null };
  const fromProfile = playAccessFromParentProfile(user, profile);
  if (fromProfile) return { loading: false, access: fromProfile, error: null };
  return { loading: true, access: null, error: null };
}

/** Droits de jeu (essai / abonnement) pour session enfant, parent connecté, ou invité. */
export function usePlayAccess(): PlayAccessState & { canPlay: boolean } {
  const { session: childSession } = useChildSession();
  const { session: parentSession, user, profile } = useParentAuth();
  const childToken = childSession?.childSessionToken;
  const [state, setState] = React.useState<PlayAccessState>(() =>
    initialPlayAccessState(childToken, parentSession, user, profile),
  );

  React.useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        if (childToken) {
          const access = await fetchPlayAccess(childToken);
          if (!cancelled) setState({ loading: false, access, error: null });
          return;
        }
        if (parentSession) {
          const fromProfile = playAccessFromParentProfile(user, profile);
          if (fromProfile && !cancelled) {
            setState({ loading: false, access: fromProfile, error: null });
          }
          const access = await fetchPlayAccessParent(parentSession);
          if (!cancelled) setState({ loading: false, access, error: null });
          return;
        }
        if (!cancelled) setState({ loading: false, access: guestAccess, error: null });
      } catch (e) {
        if (!cancelled) {
          const fallback = playAccessFromParentProfile(user, profile);
          setState({
            loading: false,
            access: fallback ?? { canPlay: false, reason: "access_check_failed" },
            error: e instanceof Error ? e.message : String(e),
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [childToken, parentSession, user, profile]);

  const canPlay = state.access?.canPlay ?? !state.loading;

  return { ...state, canPlay };
}
