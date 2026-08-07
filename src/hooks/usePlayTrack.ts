import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { getAdminPlayTrackChoice } from "../auth/adminPlayTrackStorage";
import { getChildPlayTrack } from "../auth/childTrackStorage";
import { getUserPlayTrack, type UserPlayTrackScope } from "../auth/userPlayTrackStorage";
import { useChildSession } from "../auth/ChildSessionContext";
import { useUserCourseSelection } from "../userCourseSelectionContext";
import { parsePlayTrackParam, type PlayTrack } from "../tracks";

/** Filière active pour filtrer les entrées au jeu (null = pas de filtre). */
export function usePlayTrack(): PlayTrack | null {
  const [searchParams] = useSearchParams();
  const { session: childSession } = useChildSession();
  const courseSelection = useUserCourseSelection();

  const userScope: UserPlayTrackScope | null = courseSelection
    ? { classeKey: courseSelection.classe.key, subject: courseSelection.matiere.subject }
    : null;

  return useMemo(() => {
    const fromUrl = parsePlayTrackParam(searchParams.get("track"));
    if (fromUrl) return fromUrl;

    if (childSession?.childId) {
      return getChildPlayTrack(childSession.childId);
    }

    const adminChoice = getAdminPlayTrackChoice();
    if (adminChoice !== undefined) return adminChoice;

    if (userScope) {
      return getUserPlayTrack(userScope);
    }

    return null;
  }, [searchParams, childSession?.childId, userScope?.classeKey, userScope?.subject]);
}
