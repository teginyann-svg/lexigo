import type { FastifyInstance } from "fastify";
import { listStore } from "../store/listStore";

export async function playListsRoutes(app: FastifyInstance) {
  app.get("/api/play/lists/:id", async (req, reply) => {
    const id = (req.params as any).id as string;
    const list = listStore.get(id);
    if (!list) return reply.code(404).send({ error: "NOT_FOUND" });
    if (!list.published) return reply.code(403).send({ error: "NOT_PUBLISHED" });
    const entries = (list.entries ?? []).filter((e: any) => e?.enabled !== false);
    return {
      id: list.id,
      title: list.title,
      subject: list.subject,
      correctionRules: list.correctionRules,
      entries,
    };
  });
}

