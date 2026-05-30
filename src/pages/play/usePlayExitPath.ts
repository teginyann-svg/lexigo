import { useMemo } from "react";
import { useChildSession } from "../../auth/ChildSessionContext";
import { USER_HOME_PATH, childPlayPath } from "../../routes/appPaths";

/** Cible de sortie après une partie (catalogue enfant ou accueil). */
export function usePlayExitPath(): string {
  const { session } = useChildSession();
  return useMemo(() => {
    if (session?.childId) return childPlayPath(session.childId);
    return USER_HOME_PATH;
  }, [session?.childId]);
}
