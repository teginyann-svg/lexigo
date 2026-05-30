import { useEffect, useRef } from "react";
import {
  fetchPlayProgress,
  PlayForbiddenError,
  putPlayProgress,
} from "../../../api/progress";
import {
  loadLocalListProgress,
  parseSwipeListProgress,
  removeLocalListProgress,
  setSwipeRemoteListSave,
  type SwipeListProgress,
} from "./swipeProgress";

const SAVE_DEBOUNCE_MS = 500;

export type SwipeServerProgressStatus =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ready" }
  | { kind: "forbidden"; message: string }
  | { kind: "error"; message: string };

/** Charge / migre la progression Swipe depuis le serveur (session enfant). */
export function useSwipeServerProgress(options: {
  listDataId: string | undefined;
  dataPresent: boolean;
  childSessionToken: string | undefined;
  onLoaded: (listProgress: SwipeListProgress) => void;
  onStatus: (status: SwipeServerProgressStatus) => void;
}): void {
  const { listDataId, dataPresent, childSessionToken, onLoaded, onStatus } = options;
  const saveTimerRef = useRef<number | null>(null);
  const onLoadedRef = useRef(onLoaded);
  const onStatusRef = useRef(onStatus);

  onLoadedRef.current = onLoaded;
  onStatusRef.current = onStatus;

  useEffect(() => {
    if (!childSessionToken || !listDataId) {
      setSwipeRemoteListSave(null);
      return;
    }

    const scheduleSave = (listId: string, listProgress: SwipeListProgress) => {
      if (saveTimerRef.current != null) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        void putPlayProgress(childSessionToken, listId, { swipe: listProgress }).catch((e) => {
          console.warn("[lexigo] swipe progress save:", e instanceof Error ? e.message : e);
        });
      }, SAVE_DEBOUNCE_MS);
    };

    setSwipeRemoteListSave(scheduleSave);

    return () => {
      setSwipeRemoteListSave(null);
      if (saveTimerRef.current != null) window.clearTimeout(saveTimerRef.current);
    };
  }, [childSessionToken, listDataId]);

  useEffect(() => {
    if (!dataPresent || !listDataId) {
      onStatusRef.current({ kind: "idle" });
      return;
    }

    if (!childSessionToken) {
      onStatusRef.current({ kind: "ready" });
      return;
    }

    let cancelled = false;
    onStatusRef.current({ kind: "loading" });

    void (async () => {
      try {
        const remote = await fetchPlayProgress(childSessionToken, listDataId);
        let listProgress = remote.swipe ? parseSwipeListProgress(remote.swipe) : null;
        const remoteHasData =
          listProgress &&
          (listProgress.wordsCompleted > 0 ||
            (listProgress.firstAttemptKnown ?? 0) > 0 ||
            (listProgress.firstAttemptMissed ?? 0) > 0);

        if (!remoteHasData) {
          const local = loadLocalListProgress(listDataId);
          if (local) {
            listProgress = local;
            await putPlayProgress(childSessionToken, listDataId, { swipe: local });
            removeLocalListProgress(listDataId);
          }
        }

        if (!cancelled) {
          onLoadedRef.current(listProgress ?? parseSwipeListProgress(null));
          onStatusRef.current({ kind: "ready" });
        }
      } catch (e) {
        if (cancelled) return;
        if (e instanceof PlayForbiddenError) {
          onStatusRef.current({ kind: "forbidden", message: e.message });
          return;
        }
        onStatusRef.current({
          kind: "error",
          message: e instanceof Error ? e.message : String(e),
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [childSessionToken, listDataId, dataPresent]);
}
