import { z } from "zod";

export const fuseeProgressQuerySchema = z.object({
  annee: z.string().trim().min(1, "Année requise"),
});

export const fuseeWeakFactSchema = z.object({
  a: z.number().int().min(1).max(12),
  b: z.number().int().min(1).max(12),
  count: z.number().int().min(1),
});

export const fuseeProgressPayloadSchema = z.object({
  levelsCompleted: z.array(z.number().int().min(1).max(5)).default([]),
  bestScores: z.record(z.string(), z.number().int().min(0)).default({}),
  lastLevel: z.number().int().min(1).max(5).nullable().default(null),
  weakFacts: z.array(fuseeWeakFactSchema).default([]),
});

export const putFuseeProgressBodySchema = z.object({
  payload: fuseeProgressPayloadSchema,
});

export type FuseeProgressPayloadDto = z.infer<typeof fuseeProgressPayloadSchema>;

export const FUSEE_GAME_ID = "fusee-multiplication";
