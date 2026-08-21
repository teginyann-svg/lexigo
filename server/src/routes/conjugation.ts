import type { FastifyPluginAsync } from "fastify";
import { PRACTICE_MODE_IDS, type ConjugationModeId, type PracticeAspectFilter } from "../domain/conjugation";
import {
  conjugationCatalogStats,
  ensureConjugationFormIndex,
  generatePracticeQuestions,
  getVerbConjugation,
  listConjugationInfinitives,
  searchConjugation,
} from "../services/conjugationService";

type PracticeGenerateBody = {
  infinitives?: unknown;
  modes?: unknown;
  aspect?: unknown;
  count?: unknown;
  format?: unknown;
};

export const conjugationRoutes: FastifyPluginAsync = async (app) => {
  // Warm reverse index in the background after routes register.
  void ensureConjugationFormIndex().catch((err) => {
    app.log.error({ err }, "conjugation form index failed");
  });

  app.get("/api/conjugation/meta", async () => conjugationCatalogStats());

  app.get<{ Querystring: { q?: string; limit?: string } }>(
    "/api/conjugation/verbs",
    async (request) => {
      const limit = request.query.limit ? Number(request.query.limit) : 40;
      return {
        verbs: listConjugationInfinitives(request.query.q, Number.isFinite(limit) ? limit : 40),
      };
    },
  );

  app.get<{ Querystring: { q?: string; limit?: string } }>(
    "/api/conjugation/search",
    async (request, reply) => {
      const q = String(request.query.q ?? "").trim();
      if (!q) return { query: "", hits: [] };
      if (q.length > 80) {
        return reply.code(400).send({ error: "QUERY_TOO_LONG", message: "Requête trop longue." });
      }
      const limit = request.query.limit ? Number(request.query.limit) : 30;
      const hits = await searchConjugation(q, Number.isFinite(limit) ? limit : 30);
      return { query: q, hits };
    },
  );

  app.get<{ Params: { infinitive: string } }>(
    "/api/conjugation/verbs/:infinitive",
    async (request, reply) => {
      const decoded = decodeURIComponent(request.params.infinitive);
      const payload = getVerbConjugation(decoded);
      if (!payload) {
        return reply.code(404).send({
          error: "VERB_NOT_FOUND",
          message: `Verbe inconnu : ${decoded}`,
        });
      }
      return payload;
    },
  );

  app.post<{ Body: PracticeGenerateBody }>(
    "/api/conjugation/practice/generate",
    async (request, reply) => {
      const body = request.body ?? {};
      const infinitives = Array.isArray(body.infinitives)
        ? body.infinitives.map((v) => String(v ?? ""))
        : [];
      const modes = Array.isArray(body.modes)
        ? body.modes
            .map((m) => String(m ?? "") as ConjugationModeId)
            .filter((m) => (PRACTICE_MODE_IDS as readonly string[]).includes(m))
        : [];
      const aspectRaw = String(body.aspect ?? "both");
      const aspect = (
        aspectRaw === "simple" || aspectRaw === "compound" || aspectRaw === "both"
          ? aspectRaw
          : null
      ) as PracticeAspectFilter | null;
      const count = Number(body.count);
      const formatRaw = String(body.format ?? "form");
      const format = formatRaw === "cloze" || formatRaw === "form" ? formatRaw : null;

      if (!aspect) {
        return reply.code(400).send({
          error: "ASPECT_INVALID",
          message: "Aspect invalide (simple, compound ou both).",
        });
      }
      if (!format) {
        return reply.code(400).send({
          error: "FORMAT_INVALID",
          message: "Format invalide (form ou cloze).",
        });
      }

      try {
        return generatePracticeQuestions({ infinitives, modes, aspect, count, format });
      } catch (err: unknown) {
        const code =
          err && typeof err === "object" && "code" in err
            ? String((err as { code?: string }).code ?? "PRACTICE_ERROR")
            : "PRACTICE_ERROR";
        const message = err instanceof Error ? err.message : "Génération impossible.";
        const status =
          code === "VERBS_REQUIRED" ||
          code === "MODES_REQUIRED" ||
          code === "COUNT_INVALID" ||
          code === "NO_FORMS"
            ? 400
            : 500;
        return reply.code(status).send({ error: code, message });
      }
    },
  );
};
