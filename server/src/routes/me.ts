import type { FastifyInstance, FastifyReply } from "fastify";
import { z } from "zod";
import { createChildSchema, patchChildSchema } from "../domain/child";
import { requireAuth } from "../middleware/requireAuth";
import { requireSupabaseAdmin } from "../lib/supabaseAdmin";
import {
  ChildLimitError,
  ChildNotFoundError,
  createChild,
  listChildren,
  patchChild,
} from "../services/childrenService";
import { listPlayableListsForChild } from "../services/childPlayListsService";
import { getParentDashboard } from "../services/parentDashboardService";

function validationReply(reply: FastifyReply, err: z.ZodError) {
  return reply.code(400).send({
    error: "VALIDATION_ERROR",
    message: err.issues[0]?.message ?? "Données invalides",
    details: err.issues,
  });
}
export async function meRoutes(app: FastifyInstance) {
  app.get("/api/me", { preHandler: requireAuth }, async (request, reply) => {
    const user = request.authUser!;
    const sb = requireSupabaseAdmin();
    const { data, error } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();

    if (error) {
      return reply.code(500).send({ error: "PROFILE_FETCH_FAILED", message: error.message });
    }

    if (!data) {
      return reply.code(404).send({ error: "PROFILE_NOT_FOUND" });
    }

    return {
      user: { id: user.id, email: user.email },
      profile: data,
    };
  });

  app.get("/api/me/children", { preHandler: requireAuth }, async (request, reply) => {
    const user = request.authUser!;
    const sb = requireSupabaseAdmin();

    try {
      return await listChildren(sb, user.id);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return reply.code(500).send({ error: "CHILDREN_FETCH_FAILED", message });
    }
  });

  app.post("/api/me/children", { preHandler: requireAuth }, async (request, reply) => {
    const user = request.authUser!;
    const parsed = createChildSchema.safeParse(request.body ?? {});
    if (!parsed.success) return validationReply(reply, parsed.error);

    const sb = requireSupabaseAdmin();

    try {
      const child = await createChild(sb, user.id, parsed.data);
      return reply.code(201).send(child);
    } catch (error) {
      if (error instanceof ChildLimitError) {
        return reply.code(403).send({ error: "CHILD_LIMIT_REACHED", message: error.message });
      }
      const message = error instanceof Error ? error.message : String(error);
      return reply.code(500).send({ error: "CHILD_CREATE_FAILED", message });
    }
  });

  app.patch("/api/me/children/:id", { preHandler: requireAuth }, async (request, reply) => {
    const user = request.authUser!;
    const childId = (request.params as { id: string }).id;
    const parsed = patchChildSchema.safeParse(request.body ?? {});
    if (!parsed.success) return validationReply(reply, parsed.error);

    const sb = requireSupabaseAdmin();

    try {
      return await patchChild(sb, user.id, childId, parsed.data);
    } catch (error) {
      if (error instanceof ChildNotFoundError) {
        return reply.code(404).send({ error: "NOT_FOUND", message: error.message });
      }
      if (error instanceof ChildLimitError) {
        return reply.code(403).send({ error: "CHILD_LIMIT_REACHED", message: error.message });
      }
      const message = error instanceof Error ? error.message : String(error);
      return reply.code(500).send({ error: "CHILD_UPDATE_FAILED", message });
    }
  });

  /** Synthèse progression par enfant (listes jouées, dernière activité, maîtrise Swipe). */
  app.get("/api/me/dashboard", { preHandler: requireAuth }, async (request, reply) => {
    const user = request.authUser!;
    const sb = requireSupabaseAdmin();

    try {
      return await getParentDashboard(sb, user.id);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return reply.code(500).send({ error: "DASHBOARD_FETCH_FAILED", message });
    }
  });

  /** Catalogue auto-filtré (lecture seule) — « X listes disponibles pour Léa ». */
  app.get("/api/me/children/:childId/available-lists", { preHandler: requireAuth }, async (request, reply) => {
    const user = request.authUser!;
    const childId = (request.params as { childId: string }).childId;
    const sb = requireSupabaseAdmin();

    try {
      return await listPlayableListsForChild(sb, user.id, childId);
    } catch (error) {
      if (error instanceof ChildNotFoundError) {
        return reply.code(404).send({ error: "NOT_FOUND", message: error.message });
      }
      const message = error instanceof Error ? error.message : String(error);
      return reply.code(500).send({ error: "AVAILABLE_LISTS_FETCH_FAILED", message });
    }
  });
}
