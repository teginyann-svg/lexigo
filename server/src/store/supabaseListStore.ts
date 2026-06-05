import { createEmptyList, vocabListSchema, type VocabList } from "../domain/vocab";
import { requireSupabaseAdmin } from "../lib/supabaseAdmin";
import { wrapSupabaseStoreError } from "../lib/supabaseFetch";
import { rowToVocabList, vocabListToRow, type LexigoListRow } from "./listRowMapping";
import type { ListStoreBackend } from "./listStoreTypes";

async function supabaseListOp<T>(op: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (err) {
    throw wrapSupabaseStoreError(op, err);
  }
}

function mapRows(rows: LexigoListRow[]): VocabList[] {
  return rows.map((row) => rowToVocabList(row));
}

export const supabaseListStore: ListStoreBackend = {
  async list() {
    return supabaseListOp("list", async () => {
      const sb = requireSupabaseAdmin();
      const { data, error } = await sb
        .from("lexigo_lists")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return mapRows((data ?? []) as LexigoListRow[]);
    });
  },

  async get(id: string) {
    return supabaseListOp("get", async () => {
      const sb = requireSupabaseAdmin();
      const { data, error } = await sb.from("lexigo_lists").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return rowToVocabList(data as LexigoListRow);
    });
  },

  async create(id: string) {
    return supabaseListOp("create", async () => {
      const list = createEmptyList(id);
      const sb = requireSupabaseAdmin();
      const { data, error } = await sb
        .from("lexigo_lists")
        .insert(vocabListToRow(list))
        .select("*")
        .single();
      if (error) throw error;
      return rowToVocabList(data as LexigoListRow);
    });
  },

  async patch(id: string, patch: Partial<VocabList>) {
    return supabaseListOp("patch", async () => {
      const sb = requireSupabaseAdmin();
      const { data: existing, error: getErr } = await sb
        .from("lexigo_lists")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (getErr) throw getErr;
      if (!existing) return null;

      const prev = rowToVocabList(existing as LexigoListRow);
      const mergedCorrectionRules = {
        ...prev.correctionRules,
        ...(patch.correctionRules ?? {}),
      };
      const next = vocabListSchema.parse({
        ...prev,
        ...patch,
        correctionRules: mergedCorrectionRules,
        id,
        updatedAt: Date.now(),
      });

      const { data, error } = await sb
        .from("lexigo_lists")
        .update(vocabListToRow(next, true))
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return rowToVocabList(data as LexigoListRow);
    });
  },

  async delete(id: string) {
    return supabaseListOp("delete", async () => {
      const sb = requireSupabaseAdmin();
      const { data, error } = await sb.from("lexigo_lists").delete().eq("id", id).select("id");
      if (error) throw error;
      return (data?.length ?? 0) > 0;
    });
  },
};
