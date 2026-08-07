import type { VocabList } from "./types";
import { fetchJson } from "./fetchJson";
import { loadHardcodedListsFromSnapshot } from "./hardcodedListsSnapshot";

export async function listLists(): Promise<VocabList[]> {
  try {
    return await fetchJson("/api/lists");
  } catch (apiErr) {
    try {
      return await loadHardcodedListsFromSnapshot();
    } catch {
      throw apiErr;
    }
  }
}

export async function getList(id: string): Promise<VocabList> {
  try {
    return await fetchJson(`/api/lists/${encodeURIComponent(id)}`);
  } catch (apiErr) {
    try {
      const lists = await loadHardcodedListsFromSnapshot();
      const found = lists.find((l) => l.id === id);
      if (!found) {
        throw new Error(`Liste introuvable (id: ${id}). L’API ne répond pas et cette id n’est pas dans le snapshot.`);
      }
      return found;
    } catch (snapErr) {
      if (snapErr instanceof Error && snapErr.message.startsWith("Liste introuvable")) throw snapErr;
      throw apiErr;
    }
  }
}

export async function createList(): Promise<VocabList> {
  return await fetchJson("/api/lists", { method: "POST" });
}

export async function patchList(
  id: string,
  patch: Partial<Pick<VocabList, "title" | "description" | "subject" | "classe" | "annee" | "niveau" | "tracks" | "published" | "entries" | "correctionRules">>,
): Promise<VocabList> {
  return await fetchJson(`/api/lists/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export async function deleteList(id: string): Promise<void> {
  await fetchJson(`/api/lists/${encodeURIComponent(id)}`, { method: "DELETE" });
}

