import { z } from "zod";

export const MAX_ACTIVE_CHILDREN = 3;

export const CHILD_LANGUAGE_OPTIONS = ["Allemand", "Anglais", "Français", "Italien"] as const;

const pinSchema = z.string().regex(/^\d{4,6}$/, "PIN : 4 à 6 chiffres");

export const createChildSchema = z
  .object({
    display_name: z.string().trim().min(1, "Prénom requis").max(50),
    harmos_year: z.number().int().min(6).max(11),
    languages: z
      .array(z.enum(CHILD_LANGUAGE_OPTIONS))
      .min(1, "Au moins une langue")
      .max(CHILD_LANGUAGE_OPTIONS.length),
    pin: pinSchema,
  })
  .strict();

export const patchChildSchema = z
  .object({
    display_name: z.string().trim().min(1).max(50).optional(),
    harmos_year: z.number().int().min(6).max(11).optional(),
    languages: z
      .array(z.enum(CHILD_LANGUAGE_OPTIONS))
      .min(1)
      .max(CHILD_LANGUAGE_OPTIONS.length)
      .optional(),
    pin: pinSchema.optional(),
    is_active: z.boolean().optional(),
  })
  .strict();

export type CreateChildInput = z.infer<typeof createChildSchema>;
export type PatchChildInput = z.infer<typeof patchChildSchema>;

export type ChildSummaryRow = {
  id: string;
  display_name: string;
  harmos_year: number;
  languages: string[];
  is_active: boolean;
  created_at: string;
};

export const childSummarySelect =
  "id, display_name, harmos_year, languages, is_active, created_at" as const;
