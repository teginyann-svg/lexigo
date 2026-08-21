import { z } from "zod";

export const swipeListProgressSchema = z
  .object({
    wordsCompleted: z.number().int().min(0),
    firstAttemptKnown: z.number().int().min(0).optional(),
    firstAttemptMissed: z.number().int().min(0).optional(),
  })
  .strict();

export type SwipeListProgressPayload = z.infer<typeof swipeListProgressSchema>;

export const putPlayProgressSchema = z
  .object({
    swipe: swipeListProgressSchema.optional(),
    defi: z.record(z.string(), z.unknown()).optional(),
  })
  .strict()
  .refine((body) => body.swipe !== undefined || body.defi !== undefined, {
    message: "Au moins swipe ou defi requis",
  });

export type PutPlayProgressInput = z.infer<typeof putPlayProgressSchema>;

export const playProgressQuerySchema = z.object({
  listId: z.string().min(1),
});
