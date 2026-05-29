import { createEmptyList, vocabListSchema, type VocabList } from "../domain/vocab";
import { requireSupabaseAdmin } from "../lib/supabaseAdmin";
import { rowToVocabList, vocabListToRow, type LexigoListRow } from "./listRowMapping";
import type { ListStoreBackend } from "./listStoreTypes";

function mapRows(rows: LexigoListRow[]): VocabList[] {
  return rows.map((row) => rowToVocabList(row));
}

export const supabaseListStore: ListStoreBackend = {
  async list() {
    const sb = requireSupabaseAdmin();
    const { data, error } = await sb
      .from("lexigo_lists")
      .select("*")
      .order("updated_at", { ascending: false });
    if (error) throw new Error(`lexigo_lists list: ${error.message}`);
    return mapRows((data ?? []) as LexigoListRow[]);
  },

  async get(id: string) {
    const sb = requireSupabaseAdmin();
    const { data, error } = await sb.from("lexigo_lists").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(`lexigo_lists get: ${error.message}`);
    if (!data) return null;
    return rowToVocabList(data as LexigoListRow);
  },

  async create(id: string) {
    const list = createEmptyList(id);
    const sb = requireSupabaseAdmin();
    const { data, error } = await sb
      .from("lexigo_lists")
      .insert(vocabListToRow(list))
      .select("*")
      .single();
    if (error) throw new Error(`lexigo_lists create: ${error.message}`);
    return rowToVocabList(data as LexigoListRow);
  },

  async patch(id: string, patch: Partial<VocabList>) {
    const sb = requireSupabaseAdmin();
    const { data: existing, error: getErr } = await sb
      .from("lexigo_lists")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (getErr) throw new Error(`lexigo_lists patch read: ${getErr.message}`);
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
    if (error) throw new Error(`lexigo_lists patch: ${error.message}`);
    return rowToVocabList(data as LexigoListRow);
  },

  async delete(id: string) {
    const sb = requireSupabaseAdmin();
    const { data, error } = await sb.from("lexigo_lists").delete().eq("id", id).select("id");
    if (error) throw new Error(`lexigo_lists delete: ${error.message}`);
    return (data?.length ?? 0) > 0;
  },
};
