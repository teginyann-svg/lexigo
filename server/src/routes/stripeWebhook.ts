import type { FastifyInstance } from "fastify";
import { getStripe, getStripeWebhookSecret } from "../lib/stripeConfig";
import { requireSupabaseAdmin } from "../lib/supabaseAdmin";
import { handleStripeWebhookEvent } from "../services/stripeService";

/** Webhook Stripe — corps brut requis pour la signature. */
export async function stripeWebhookRoutes(app: FastifyInstance) {
  app.addContentTypeParser(
    "application/json",
    { parseAs: "buffer" },
    (_req, body, done) => {
      done(null, body);
    },
  );

  app.post("/api/webhooks/stripe", async (request, reply) => {
    const webhookSecret = getStripeWebhookSecret();
    if (!webhookSecret) {
      return reply.code(503).send({ error: "STRIPE_WEBHOOK_NOT_CONFIGURED" });
    }

    const signature = request.headers["stripe-signature"];
    if (!signature || typeof signature !== "string") {
      return reply.code(400).send({ error: "MISSING_STRIPE_SIGNATURE" });
    }

    const rawBody = request.body as Buffer;
    if (!Buffer.isBuffer(rawBody)) {
      return reply.code(400).send({ error: "INVALID_BODY" });
    }

    let event;
    try {
      event = getStripe().webhooks.constructEvent(rawBody, signature, webhookSecret);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      request.log.warn({ message }, "Stripe webhook signature failed");
      return reply.code(400).send({ error: "INVALID_SIGNATURE", message });
    }

    const sb = requireSupabaseAdmin();

    try {
      await handleStripeWebhookEvent(sb, event);
      return { received: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      request.log.error({ message, type: event.type }, "Stripe webhook handler failed");
      return reply.code(500).send({ error: "WEBHOOK_HANDLER_FAILED", message });
    }
  });
}
