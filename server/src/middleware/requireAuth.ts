import type { FastifyReply, FastifyRequest } from "fastify";
import { requireSupabaseAdmin } from "../lib/supabaseAdmin";

export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  const header = request.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return reply.code(401).send({ error: "UNAUTHORIZED", message: "Token manquant" });
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    return reply.code(401).send({ error: "UNAUTHORIZED", message: "Token manquant" });
  }

  const sb = requireSupabaseAdmin();
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) {
    return reply.code(401).send({ error: "UNAUTHORIZED", message: "Token invalide" });
  }

  request.authUser = data.user;
}
