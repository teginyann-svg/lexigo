import type { FastifyInstance, FastifyReply } from "fastify";
import { z } from "zod";
import {
  fuseeProgressQuerySchema,
  putFuseeProgressBodySchema,
} from "../domain/fuseeProgress";
import { requireAuth } from "../middleware/requireAuth";
import { requireSupabaseAdmin } from "../lib/supabaseAdmin";
import { getFuseeProgress, upsertFuseeProgress } from "../services/fuseeProgressService";
import { getPlayAccessForParent } from "../services/progressService";

function validationReply(reply: FastifyReply, err: z.ZodError) {
  return reply.code(400).send({
    error: "VALIDATION_ERROR",
    message: err.issues[0]?.message ?? "Données invalides",
    details: err.issues,
  });
}

export async function fuseeProgressRoutes(app: FastifyInstance) {
  app.get("/api/me/games/fusee/progress", { preHandler: requireAuth }, async (request, reply) => {
    const parsed = fuseeProgressQuerySchema.safeParse(request.query ?? {});
    if (!parsed.success) return validationReply(reply, parsed.error);

    const sb = requireSupabaseAdmin();
    const parentId = request.authUser!.id;
    try {
      const access = await getPlayAccessForParent(sb, parentId);
      if (!access.canPlay) {
        return reply.code(403).send({
          error: "PLAY_FORBIDDEN",
          message: "Essai terminé ou abonnement requis",
          ...access,
        });
      }

      const row = await getFuseeProgress(sb, parentId, parsed.data.annee);
      return {
        gameId: row.gameId,
        annee: row.annee,
        payload: row.payload,
        updatedAt: row.updatedAt,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return reply.code(500).send({ error: "FUSEE_PROGRESS_READ_FAILED", message });
    }
  });

  app.put("/api/me/games/fusee/progress", { preHandler: requireAuth }, async (request, reply) => {
    const parsedQuery = fuseeProgressQuerySchema.safeParse(request.query ?? {});
    if (!parsedQuery.success) return validationReply(reply, parsedQuery.error);

    const parsedBody = putFuseeProgressBodySchema.safeParse(request.body ?? {});
    if (!parsedBody.success) return validationReply(reply, parsedBody.error);

    const sb = requireSupabaseAdmin();
    const parentId = request.authUser!.id;
    try {
      const access = await getPlayAccessForParent(sb, parentId);
      if (!access.canPlay) {
        return reply.code(403).send({
          error: "PLAY_FORBIDDEN",
          message: "Essai terminé ou abonnement requis",
          ...access,
        });
      }

      const row = await upsertFuseeProgress(
        sb,
        parentId,
        parsedQuery.data.annee,
        parsedBody.data.payload,
      );
      return {
        gameId: row.gameId,
        annee: row.annee,
        payload: row.payload,
        updatedAt: row.updatedAt,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return reply.code(500).send({ error: "FUSEE_PROGRESS_WRITE_FAILED", message });
    }
  });
}
