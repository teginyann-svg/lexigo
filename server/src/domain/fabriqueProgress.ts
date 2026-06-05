import { z } from "zod";

export const fabriqueProgressQuerySchema = z.object({
  annee: z.string().trim().min(1, "Année requise"),
});

export const fabriqueTableProgressSchema = z.object({
  tierCompleted: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]).default(0),
});

export const fabriqueProgressPayloadSchema = z
  .object({
    tables: z.record(z.string(), fabriqueTableProgressSchema).default({}),
    /** @deprecated Ignoré — les tables ne sont plus verrouillées. */
    unlockedTable: z.number().int().min(2).max(12).optional(),
  })
  .transform(({ tables }) => ({ tables }));

export const putFabriqueProgressBodySchema = z.object({
  payload: fabriqueProgressPayloadSchema,
});

export type FabriqueProgressPayloadDto = z.infer<typeof fabriqueProgressPayloadSchema>;

export const FABRIQUE_GAME_ID = "fabrique-tables";
