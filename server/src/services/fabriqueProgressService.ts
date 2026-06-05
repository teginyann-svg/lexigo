import type { SupabaseClient } from "@supabase/supabase-js";
import {
  FABRIQUE_GAME_ID,
  type FabriqueProgressPayloadDto,
  fabriqueProgressPayloadSchema,
} from "../domain/fabriqueProgress";

export type FabriqueProgressRow = {
  gameId: string;
  annee: string;
  payload: FabriqueProgressPayloadDto;
  updatedAt: string | null;
};

function emptyPayload(): FabriqueProgressPayloadDto {
  return fabriqueProgressPayloadSchema.parse({});
}

export async function getFabriqueProgress(
  sb: SupabaseClient,
  userId: string,
  annee: string,
): Promise<FabriqueProgressRow> {
  const { data, error } = await sb
    .from("skolia_game_progress")
    .select("game_id, annee, payload, updated_at")
    .eq("user_id", userId)
    .eq("game_id", FABRIQUE_GAME_ID)
    .eq("annee", annee)
    .maybeSingle();

  if (error) throw new Error(error.message);

  if (!data) {
    return {
      gameId: FABRIQUE_GAME_ID,
      annee,
      payload: emptyPayload(),
      updatedAt: null,
    };
  }

  return {
    gameId: data.game_id as string,
    annee: data.annee as string,
    payload: fabriqueProgressPayloadSchema.parse(data.payload ?? {}),
    updatedAt: data.updated_at as string,
  };
}

export async function upsertFabriqueProgress(
  sb: SupabaseClient,
  userId: string,
  annee: string,
  payload: FabriqueProgressPayloadDto,
): Promise<FabriqueProgressRow> {
  const parsed = fabriqueProgressPayloadSchema.parse(payload);
  const { data, error } = await sb
    .from("skolia_game_progress")
    .upsert(
      {
        user_id: userId,
        game_id: FABRIQUE_GAME_ID,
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
    payload: fabriqueProgressPayloadSchema.parse(data.payload ?? {}),
    updatedAt: data.updated_at as string,
  };
}
