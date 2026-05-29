import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { listStore } from "../store/listStore";

export async function listsRoutes(app: FastifyInstance) {
  app.get("/api/lists", async () => {
    return listStore.list();
  });

  app.get("/api/lists/:id", async (req, reply) => {
    const id = (req.params as any).id as string;
    const list = listStore.get(id);
    if (!list) return reply.code(404).send({ error: "NOT_FOUND" });
    return list;
  });

  app.post("/api/lists", async () => {
    const id = crypto.randomUUID();
    return listStore.create(id);
  });

  const patchSchema = z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
      subject: z.string().optional(),
      classe: z.string().optional(),
      annee: z.string().optional(),
      niveau: z.string().optional(),
      published: z.boolean().optional(),
      correctionRules: z
        .object({
          trim: z.boolean().optional(),
          caseSensitive: z.boolean().optional(),
          ignoreAccents: z.boolean().optional(),
          ignorePunctuation: z.boolean().optional(),
          fuzzyMode: z.enum(["exact", "lev10", "lev40", "jaroWinkler"]).optional(),
        })
        .optional(),
      entries: z
        .array(
          z.object({
            id: z.string(),
            source: z.string().optional(),
            forms: z.string().optional(),
            translation: z.string().optional(),
            enabled: z.boolean().optional(),
          }),
        )
        .optional(),
    })
    .strict();

  app.patch("/api/lists/:id", async (req, reply) => {
    const id = (req.params as any).id as string;
    const patch = patchSchema.parse(req.body ?? {});
    const updated = listStore.patch(id, patch as any);
    if (!updated) return reply.code(404).send({ error: "NOT_FOUND" });
    return updated;
  });

  app.delete("/api/lists/:id", async (req, reply) => {
    const id = (req.params as any).id as string;
    const ok = listStore.delete(id);
    if (!ok) return reply.code(404).send({ error: "NOT_FOUND" });
    return reply.code(204).send();
  });
}

