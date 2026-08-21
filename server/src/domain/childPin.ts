import { z } from "zod";

export const verifyChildPinSchema = z
  .object({
    pin: z.string().regex(/^\d{4,6}$/, "PIN : 4 à 6 chiffres"),
  })
  .strict();

export type VerifyChildPinInput = z.infer<typeof verifyChildPinSchema>;

export const MAX_PIN_ATTEMPTS = 5;
export const PIN_LOCKOUT_MS = 15 * 60 * 1000;
