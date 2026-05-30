import { useEffect, useState, useCallback, useMemo } from "react";
import type { PlayVocabList } from "../../api/types";
import { fetchJson } from "../../api/fetchJson";
import { loadPlayVocabListFromSnapshot } from "../../api/hardcodedListsSnapshot";
import { isRecapTestListId, loadRecapTestPlayList } from "../user/recapTest";
import { useChildSession } from "../../auth/ChildSessionContext";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { childSessionHeaders } from "../../auth/childSessionStorage";

export function usePlayVocabList(listId: string) {
  const { session: childSession } = useChildSession();
  const { session: parentSession } = useParentAuth();
  const [data, setData] = useState<PlayVocabList | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const authHeaders = useMemo((): HeadersInit | undefined => {
    if (childSession?.childSessionToken) {
      return childSessionHeaders(childSession.childSessionToken);
    }
    if (parentSession?.access_token) {
      return { Authorization: `Bearer ${parentSession.access_token}` };
    }
    return undefined;
  }, [childSession?.childSessionToken, parentSession?.access_token]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    if (!listId) return;
    void (async () => {
      setLoadError(null);
      try {
        if (isRecapTestListId(listId)) {
          setData(await loadRecapTestPlayList());
          return;
        }
        const d = await fetchJson<PlayVocabList>(
          `/api/play/lists/${encodeURIComponent(listId)}`,
          authHeaders ? { headers: authHeaders } : undefined,
        );
        setData(d);
      } catch (apiErr) {
        if (isRecapTestListId(listId)) {
          try {
            setData(await loadRecapTestPlayList());
            return;
          } catch (recapErr) {
            setData(null);
            setLoadError(recapErr instanceof Error ? recapErr.message : String(recapErr));
            return;
          }
        }
        const status =
          apiErr && typeof apiErr === "object" && "status" in apiErr
            ? (apiErr as { status?: number }).status
            : undefined;
        const isPaywall =
          status === 403 ||
          (apiErr instanceof Error && apiErr.message.includes("403"));
        if (isPaywall) {
          setData(null);
          setLoadError("PLAY_FORBIDDEN");
          return;
        }
        try {
          const d = await loadPlayVocabListFromSnapshot(listId);
          setData(d);
        } catch {
          setData(null);
          setLoadError(apiErr instanceof Error ? apiErr.message : String(apiErr));
        }
      }
    })();
  }, [listId, reloadKey, authHeaders]);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState !== "visible") return;
      if (isRecapTestListId(listId)) return;
      setReloadKey((k) => k + 1);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [listId]);

  return { data, loadError, reload };
}
