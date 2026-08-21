import { z } from "zod";

export const checkoutPlanSchema = z
  .object({
    plan: z.enum(["monthly", "yearly"]),
  })
  .strict();

export type CheckoutPlanInput = z.infer<typeof checkoutPlanSchema>;
