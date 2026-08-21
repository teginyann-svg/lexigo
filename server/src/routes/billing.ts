import type { FastifyInstance, FastifyReply } from "fastify";
import { z } from "zod";
import { checkoutPlanSchema } from "../domain/billing";
import { requireAuth } from "../middleware/requireAuth";
import { requireSupabaseAdmin } from "../lib/supabaseAdmin";
import {
  getStripePriceIds,
  isStripeConfigured,
} from "../lib/stripeConfig";
import {
  createBillingPortalSession,
  createCheckoutSession,
} from "../services/stripeService";

function validationReply(reply: FastifyReply, err: z.ZodError) {
  return reply.code(400).send({
    error: "VALIDATION_ERROR",
    message: err.issues[0]?.message ?? "Données invalides",
    details: err.issues,
  });
}

export async function billingRoutes(app: FastifyInstance) {
  app.get("/api/me/billing/config", { preHandler: requireAuth }, async () => {
    const prices = getStripePriceIds();
    return {
      stripeEnabled: isStripeConfigured(),
      prices: {
        monthly: Boolean(prices.monthly),
        yearly: Boolean(prices.yearly),
      },
    };
  });

  app.post("/api/me/billing/checkout", { preHandler: requireAuth }, async (request, reply) => {
    if (!isStripeConfigured()) {
      return reply.code(503).send({
        error: "STRIPE_NOT_CONFIGURED",
        message: "Stripe n’est pas configuré sur ce serveur.",
      });
    }

    const parsed = checkoutPlanSchema.safeParse(request.body ?? {});
    if (!parsed.success) return validationReply(reply, parsed.error);

    const user = request.authUser!;
    const sb = requireSupabaseAdmin();

    try {
      return await createCheckoutSession(sb, user.id, user.email, parsed.data.plan);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes("STRIPE_PRICE")) {
        return reply.code(503).send({ error: "STRIPE_PRICE_MISSING", message });
      }
      return reply.code(500).send({ error: "CHECKOUT_FAILED", message });
    }
  });

  app.post("/api/me/billing/portal", { preHandler: requireAuth }, async (request, reply) => {
    if (!isStripeConfigured()) {
      return reply.code(503).send({
        error: "STRIPE_NOT_CONFIGURED",
        message: "Stripe n’est pas configuré sur ce serveur.",
      });
    }

    const user = request.authUser!;
    const sb = requireSupabaseAdmin();

    try {
      return await createBillingPortalSession(sb, user.id);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message === "STRIPE_CUSTOMER_MISSING") {
        return reply.code(400).send({
          error: "STRIPE_CUSTOMER_MISSING",
          message: "Aucun abonnement Stripe lié à ce compte.",
        });
      }
      return reply.code(500).send({ error: "PORTAL_FAILED", message });
    }
  });
}
