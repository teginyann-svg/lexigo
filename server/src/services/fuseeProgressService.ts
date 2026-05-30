import type { SupabaseClient } from "@supabase/supabase-js";
import {
  FUSEE_GAME_ID,
  type FuseeProgressPayloadDto,
  fuseeProgressPayloadSchema,
} from "../domain/fuseeProgress";

export type FuseeProgressRow = {
  gameId: string;
  annee: string;
  payload: FuseeProgressPayloadDto;
  updatedAt: string | null;
};

function emptyPayload(): FuseeProgressPayloadDto {
  return fuseeProgressPayloadSchema.parse({});
}

export async function getFuseeProgress(
  sb: SupabaseClient,
  userId: string,
  annee: string,
): Promise<FuseeProgressRow> {
  const { data, error } = await sb
    .from("skolia_game_progress")
    .select("game_id, annee, payload, updated_at")
    .eq("user_id", userId)
    .eq("game_id", FUSEE_GAME_ID)
    .eq("annee", annee)
    .maybeSingle();

  if (error) throw new Error(error.message);

  if (!data) {
    return {
      gameId: FUSEE_GAME_ID,
      annee,
      payload: emptyPayload(),
      updatedAt: null,
    };
  }

  return {
    gameId: data.game_id as string,
    annee: data.annee as string,
    payload: fuseeProgressPayloadSchema.parse(data.payload ?? {}),
    updatedAt: data.updated_at as string,
  };
}

export async function upsertFuseeProgress(
  sb: SupabaseClient,
  userId: string,
  annee: string,
  payload: FuseeProgressPayloadDto,
): Promise<FuseeProgressRow> {
  const parsed = fuseeProgressPayloadSchema.parse(payload);
  const { data, error } = await sb
    .from("skolia_game_progress")
    .upsert(
      {
        user_id: userId,
        game_id: FUSEE_GAME_ID,
        annee,
        payload: parsed,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,game_id,annee" },
    )
    .select("game_id, annee, payload, updated_at")
    .single();

  if (error) throw new Error(error.message);

  return {
    gameId: data.game_id as string,
    annee: data.annee as string,
    payload: fuseeProgressPayloadSchema.parse(data.payload ?? {}),
    updatedAt: data.updated_at as string,
  };
}
