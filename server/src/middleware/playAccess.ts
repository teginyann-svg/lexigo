import type { FastifyReply, FastifyRequest } from "fastify";
import { requireSupabaseAdmin } from "../lib/supabaseAdmin";
import { getPlayAccessForParent } from "../services/progressService";
import { tryChildSession } from "./childAuth";

async function tryParentId(request: FastifyRequest): Promise<string | null> {
  const child = tryChildSession(request);
  if (child) return child.parentId;

  const header = request.headers.authorization;
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice("Bearer ".length).trim();
  if (!token) return null;

  const sb = requireSupabaseAdmin();
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user.id;
}

/** Bloque le jeu si session enfant ou parent JWT et essai/abonnement insuffisant. */
export async function enforcePlayAccess(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<boolean> {
  const parentId = await tryParentId(request);
  if (!parentId) return true;

  const sb = requireSupabaseAdmin();
  const access = await getPlayAccessForParent(sb, parentId);
  if (!access.canPlay) {
    reply.code(403).send({
      error: "PLAY_FORBIDDEN",
      message: "Essai terminé ou abonnement requis",
      ...access,
    });
    return false;
  }
  return true;
}
