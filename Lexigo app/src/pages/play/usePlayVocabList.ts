import { useEffect, useState, useCallback } from "react";
import type { PlayVocabList } from "../../api/types";
import { fetchJson } from "../../api/fetchJson";
import { loadPlayVocabListFromSnapshot } from "../../api/hardcodedListsSnapshot";
import { isRecapTestListId, loadRecapTestPlayList } from "../user/recapTest";

export function usePlayVocabList(listId: string) {
  const [data, setData] = useState<PlayVocabList | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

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
        const d = await fetchJson<PlayVocabList>(`/api/play/lists/${encodeURIComponent(listId)}`);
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
        try {
          const d = await loadPlayVocabListFromSnapshot(listId);
          setData(d);
        } catch {
          setData(null);
          setLoadError(apiErr instanceof Error ? apiErr.message : String(apiErr));
        }
      }
    })();
  }, [listId, reloadKey]);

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
