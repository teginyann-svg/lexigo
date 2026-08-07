import { z } from "zod";

export const vocabEntrySchema = z.object({
  id: z.string(),
  source: z.string().default(""),
  forms: z.string().optional().default(""),
  translation: z.string().default(""),
  enabled: z.boolean().optional().default(true),
  tracks: z.string().optional().default(""),
});

export const correctionRulesSchema = z
  .object({
    trim: z.boolean().default(false),
    caseSensitive: z.boolean().default(false),
    ignoreAccents: z.boolean().default(false),
    ignorePunctuation: z.boolean().default(false),
    fuzzyMode: z.enum(["exact", "lev10", "lev40", "jaroWinkler"]).optional().default("exact"),
  })
  .default({
    trim: false,
    caseSensitive: false,
    ignoreAccents: false,
    ignorePunctuation: false,
    fuzzyMode: "exact",
  });

export const vocabListSchema = z.object({
  id: z.string(),
  title: z.string().default(""),
  description: z.string().default(""),
  subject: z.string().default(""),
  classe: z.string().optional().default(""),
  /** Année(s) Harmos — "9" ou "6,8,9" (virgules). Defaults to "" (toutes années côté filtre). */
  annee: z.string().optional().default(""),
  /** Niveau (filière) — "VG 1", "VG 2", "VP" via le dropdown. Defaults to "" pour rester rétro-compatible. */
  niveau: z.string().optional().default(""),
  tracks: z.string().optional().default(""),
  published: z.boolean().default(false),
  correctionRules: correctionRulesSchema.optional().default({
    trim: false,
    caseSensitive: false,
    ignoreAccents: false,
    ignorePunctuation: false,
    fuzzyMode: "exact",
  }),
  entries: z.array(vocabEntrySchema).default([]),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export type VocabEntry = z.infer<typeof vocabEntrySchema>;
export type VocabList = z.infer<typeof vocabListSchema>;

export function createEmptyList(id: string): VocabList {
  const now = Date.now();
  return {
    id,
    title: "",
    description: "",
    subject: "",
    classe: "",
    annee: "",
    niveau: "",
    tracks: "",
    published: false,
    correctionRules: {
      trim: false,
      caseSensitive: false,
      ignoreAccents: false,
      ignorePunctuation: false,
      fuzzyMode: "exact",
    },
    entries: [],
    createdAt: now,
    updatedAt: now,
  };
}

