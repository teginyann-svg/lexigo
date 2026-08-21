import type { FastifyInstance, FastifyReply } from "fastify";
import { z } from "zod";
import { playProgressQuerySchema, putPlayProgressSchema } from "../domain/progress";
import { requireAuth } from "../middleware/requireAuth";
import { requireChildSession } from "../middleware/childAuth";
import { requireSupabaseAdmin } from "../lib/supabaseAdmin";
import {
  getPlayAccessForParent,
  getPlayProgress,
  upsertPlayProgress,
} from "../services/progressService";

function validationReply(reply: FastifyReply, err: z.ZodError) {
  return reply.code(400).send({
    error: "VALIDATION_ERROR",
    message: err.issues[0]?.message ?? "Données invalides",
    details: err.issues,
  });
}

function parseListIdQuery(request: { query: unknown }): string | z.ZodError {
  const parsed = playProgressQuerySchema.safeParse(request.query ?? {});
  if (!parsed.success) return parsed.error;
  return parsed.data.listId;
}

export async function progressRoutes(app: FastifyInstance) {
  /** Session enfant — droit de jeu (essai / abonnement parent). */
  app.get("/api/play/access", { preHandler: requireChildSession }, async (request, reply) => {
    const sb = requireSupabaseAdmin();
    try {
      const access = await getPlayAccessForParent(sb, request.childSession!.parentId);
      return access;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return reply.code(500).send({ error: "ACCESS_CHECK_FAILED", message });
    }
  });

  /** Parent connecté — même logique canPlay. */
  app.get("/api/me/access", { preHandler: requireAuth }, async (request, reply) => {
    const sb = requireSupabaseAdmin();
    try {
      const access = await getPlayAccessForParent(sb, request.authUser!.id);
      return access;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return reply.code(500).send({ error: "ACCESS_CHECK_FAILED", message });
    }
  });

  app.get("/api/play/progress", { preHandler: requireChildSession }, async (request, reply) => {
    const listId = parseListIdQuery(request);
    if (listId instanceof z.ZodError) return validationReply(reply, listId);

    const sb = requireSupabaseAdmin();
    const studentProfileId = request.childSession!.studentProfileId;

    try {
      const access = await getPlayAccessForParent(sb, request.childSession!.parentId);
      if (!access.canPlay) {
        return reply.code(403).send({
          error: "PLAY_FORBIDDEN",
          message: "Essai terminé ou abonnement requis",
          ...access,
        });
      }

      const row = await getPlayProgress(sb, studentProfileId, listId);
      return {
        listId,
        swipe: row?.swipe ?? null,
        defi: row?.defi ?? null,
        updatedAt: row?.updatedAt ?? null,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return reply.code(500).send({ error: "PROGRESS_FETCH_FAILED", message });
    }
  });

  app.put("/api/play/progress", { preHandler: requireChildSession }, async (request, reply) => {
    const listId = parseListIdQuery(request);
    if (listId instanceof z.ZodError) return validationReply(reply, listId);

    const parsed = putPlayProgressSchema.safeParse(request.body ?? {});
    if (!parsed.success) return validationReply(reply, parsed.error);

    const sb = requireSupabaseAdmin();
    const studentProfileId = request.childSession!.studentProfileId;

    try {
      const access = await getPlayAccessForParent(sb, request.childSession!.parentId);
      if (!access.canPlay) {
        return reply.code(403).send({
          error: "PLAY_FORBIDDEN",
          message: "Essai terminé ou abonnement requis",
          ...access,
        });
      }

      const row = await upsertPlayProgress(sb, studentProfileId, listId, parsed.data);
      return {
        listId,
        swipe: row.swipe,
        defi: row.defi,
        updatedAt: row.updatedAt,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return reply.code(500).send({ error: "PROGRESS_SAVE_FAILED", message });
    }
  });
}
