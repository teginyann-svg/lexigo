import type { FastifyInstance, FastifyReply } from "fastify";
import { z } from "zod";
import { verifyChildPinSchema } from "../domain/childPin";
import { requireChildOrParentForChild, requireChildSession } from "../middleware/childAuth";
import { requireSupabaseAdmin } from "../lib/supabaseAdmin";
import { ChildNotFoundError } from "../services/childrenService";
import {
  ChildInactiveError,
  listPlayableListsForChild,
  listPlayableListsForChildSession,
} from "../services/childPlayListsService";
import { getPlayAccessForParent } from "../services/progressService";
import {
  InvalidPinError,
  PinLockedError,
  verifyChildPinAndCreateSession,
} from "../services/childPinService";

function validationReply(reply: FastifyReply, err: z.ZodError) {
  return reply.code(400).send({
    error: "VALIDATION_ERROR",
    message: err.issues[0]?.message ?? "Données invalides",
    details: err.issues,
  });
}

export async function childRoutes(app: FastifyInstance) {
  /** Vérification PIN sans session parent — lockout DB + UUID enfant. */
  app.post("/api/child/:childId/verify-pin", async (request, reply) => {
    const childId = (request.params as { childId: string }).childId;
    const parsed = verifyChildPinSchema.safeParse(request.body ?? {});
    if (!parsed.success) return validationReply(reply, parsed.error);

    const sb = requireSupabaseAdmin();

    try {
      return await verifyChildPinAndCreateSession(sb, childId, parsed.data.pin);
    } catch (error) {
      if (error instanceof ChildNotFoundError) {
        return reply.code(404).send({ error: "NOT_FOUND", message: error.message });
      }
      if (error instanceof ChildInactiveError) {
        return reply.code(403).send({ error: "CHILD_INACTIVE", message: error.message });
      }
      if (error instanceof PinLockedError) {
        return reply.code(429).send({
          error: "PIN_LOCKED",
          message: error.message,
          lockedUntil: error.lockedUntil,
        });
      }
      if (error instanceof InvalidPinError) {
        return reply.code(401).send({
          error: "INVALID_PIN",
          message: error.message,
          locked: error.locked,
          attemptsRemaining: error.attemptsRemaining,
        });
      }
      const message = error instanceof Error ? error.message : String(error);
      return reply.code(500).send({ error: "PIN_VERIFY_FAILED", message });
    }
  });

  app.get(
    "/api/child/:childId/play-lists",
    { preHandler: requireChildOrParentForChild },
    async (request, reply) => {
      const childId = (request.params as { childId: string }).childId;
      const sb = requireSupabaseAdmin();

      try {
        if (request.childSession) {
          const access = await getPlayAccessForParent(sb, request.childSession.parentId);
          if (!access.canPlay) {
            return reply.code(403).send({
              error: "PLAY_FORBIDDEN",
              message: "Essai terminé ou abonnement requis",
              ...access,
            });
          }
          const lists = await listPlayableListsForChildSession(sb, request.childSession);
          return { lists };
        }

        const user = request.authUser!;
        const result = await listPlayableListsForChild(sb, user.id, childId, { requireActive: true });
        return { lists: result.lists };
      } catch (error) {
        if (error instanceof ChildNotFoundError) {
          return reply.code(404).send({ error: "NOT_FOUND", message: error.message });
        }
        if (error instanceof ChildInactiveError) {
          return reply.code(403).send({ error: "CHILD_INACTIVE", message: error.message });
        }
        const message = error instanceof Error ? error.message : String(error);
        return reply.code(500).send({ error: "PLAY_LISTS_FETCH_FAILED", message });
      }
    },
  );

  /** Session enfant requise — profil courant (étape 7+). */
  app.get("/api/child/me", { preHandler: requireChildSession }, async (request) => {
    return { session: request.childSession };
  });
}
