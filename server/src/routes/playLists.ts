import type { FastifyInstance } from "fastify";
import { enforcePlayAccess } from "../middleware/playAccess";
import { listStore } from "../store/listStore";

export async function playListsRoutes(app: FastifyInstance) {
  app.get("/api/play/lists/:id", async (req, reply) => {
    if (!(await enforcePlayAccess(req, reply))) return;

    const id = (req.params as { id: string }).id;
    const list = await listStore.get(id);
    if (!list) return reply.code(404).send({ error: "NOT_FOUND" });
    if (!list.published) return reply.code(403).send({ error: "NOT_PUBLISHED" });
    const entries = (list.entries ?? []).filter((e) => e?.enabled !== false);
    return {
      id: list.id,
      title: list.title,
      subject: list.subject,
      tracks: list.tracks ?? "",
      correctionRules: list.correctionRules,
      entries,
    };
  });
}
