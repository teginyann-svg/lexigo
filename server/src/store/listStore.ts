import { jsonListStore } from "./jsonListStore";
import type { ListStoreBackend } from "./listStoreTypes";
import { supabaseListStore } from "./supabaseListStore";

export type { ListStoreBackend };

function useJsonStore(): boolean {
  if (process.env.LEXIGO_USE_JSON_STORE === "1") return true;
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return !url || !key;
}

function backend(): ListStoreBackend {
  return useJsonStore() ? jsonListStore : supabaseListStore;
}

/** Backend actif (json local ou Supabase). */
export function listStoreMode(): "json" | "supabase" {
  return useJsonStore() ? "json" : "supabase";
}

export const listStore: ListStoreBackend = {
  list: () => backend().list(),
  get: (id) => backend().get(id),
  create: (id) => backend().create(id),
  patch: (id, patch) => backend().patch(id, patch),
  delete: (id) => backend().delete(id),
};
