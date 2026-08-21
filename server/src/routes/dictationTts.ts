import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { EDGE_DICTATION_VOICES } from "../../../src/dictation/edgeVoices";
import { synthesizeEdgeDictationMp3 } from "../services/dictationEdgeTtsService";

const speakBodySchema = z.object({
  text: z.string().min(1).max(2_500),
  voice: z.string().optional(),
  rate: z.number().optional(),
});

export const dictationTtsRoutes: FastifyPluginAsync = async (app) => {
  app.get("/api/dictation/voices", async () => ({
    voices: EDGE_DICTATION_VOICES.map((v) => ({
      id: v.id,
      label: v.label,
      lang: v.lang,
    })),
  }));

  app.post("/api/dictation/tts", async (req, reply) => {
    const parsed = speakBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: "invalid_body",
        message: "Texte ou paramètres de voix invalides.",
      });
    }

    try {
      const mp3 = await synthesizeEdgeDictationMp3(parsed.data);
      return reply
        .header("Content-Type", "audio/mpeg")
        .header("Cache-Control", "no-store")
        .send(mp3);
    } catch (err) {
      req.log.warn({ err }, "dictation Edge TTS failed");
      return reply.code(502).send({
        error: "tts_failed",
        message:
          err instanceof Error
            ? err.message
            : "Lecture Microsoft Edge indisponible.",
      });
    }
  });
};
