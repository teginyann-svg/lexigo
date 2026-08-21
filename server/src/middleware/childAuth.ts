import type { FastifyReply, FastifyRequest } from "fastify";
import { verifyChildSessionToken, type ChildSessionClaims } from "../lib/childSessionToken";
import { requireAuth } from "./requireAuth";
import { requireSupabaseAdmin } from "../lib/supabaseAdmin";
import { ChildNotFoundError, getChildOwnedByParent } from "../services/childrenService";

function bearerToken(request: FastifyRequest): string | null {
  const header = request.headers.authorization;
  if (!header?.startsWith("Bearer ")) return null;
  return header.slice("Bearer ".length).trim() || null;
}

/** Session enfant (token signé après PIN). */
export function tryChildSession(request: FastifyRequest): ChildSessionClaims | null {
  const token = bearerToken(request);
  if (!token) return null;
  const claims = verifyChildSessionToken(token);
  if (!claims) return null;
  return {
    childId: claims.childId,
    studentProfileId: claims.studentProfileId,
    parentId: claims.parentId,
  };
}

export async function requireChildSession(request: FastifyRequest, reply: FastifyReply) {
  const claims = tryChildSession(request);
  if (!claims) {
    return reply.code(401).send({ error: "UNAUTHORIZED", message: "Session enfant requise" });
  }
  request.childSession = claims;
}

/** Parent JWT ou session enfant ; l’enfant de l’URL doit correspondre. */
export async function requireChildOrParentForChild(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const childId = (request.params as { childId: string }).childId;
  const childClaims = tryChildSession(request);

  if (childClaims) {
    if (childClaims.childId !== childId) {
      return reply.code(403).send({ error: "FORBIDDEN", message: "Session enfant invalide" });
    }
    request.childSession = childClaims;
    return;
  }

  await requireAuth(request, reply);
  if (reply.sent) return;

  const user = request.authUser!;
  const sb = requireSupabaseAdmin();

  try {
    await getChildOwnedByParent(sb, user.id, childId);
  } catch (error) {
    if (error instanceof ChildNotFoundError) {
      return reply.code(404).send({ error: "NOT_FOUND", message: error.message });
    }
    const message = error instanceof Error ? error.message : String(error);
    return reply.code(500).send({ error: "CHILD_LOOKUP_FAILED", message });
  }
}
