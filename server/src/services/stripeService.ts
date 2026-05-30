import type Stripe from "stripe";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getAppUrl, getStripe, getStripePriceIds } from "../lib/stripeConfig";

export type ProfileBillingRow = {
  id: string;
  stripe_customer_id: string | null;
  subscription_status: string;
  trial_started_at: string | null;
};

/** Mappe le statut Stripe → `profiles.subscription_status`. */
export function mapStripeSubscriptionStatus(
  status: Stripe.Subscription.Status,
): string {
  switch (status) {
    case "trialing":
      return "trialing";
    case "active":
      return "active";
    case "past_due":
      return "past_due";
    case "canceled":
    case "unpaid":
    case "incomplete_expired":
      return "canceled";
    case "incomplete":
    case "paused":
      return "past_due";
    default:
      return "none";
  }
}

export async function getProfileForBilling(
  sb: SupabaseClient,
  userId: string,
): Promise<ProfileBillingRow | null> {
  const { data, error } = await sb
    .from("profiles")
    .select("id, stripe_customer_id, subscription_status, trial_started_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as ProfileBillingRow | null;
}

export async function updateProfileFromSubscription(
  sb: SupabaseClient,
  userId: string,
  customerId: string,
  subscription: Stripe.Subscription,
): Promise<void> {
  const status = mapStripeSubscriptionStatus(subscription.status);
  const updates: Record<string, string> = {
    stripe_customer_id: customerId,
    subscription_status: status,
  };

  const { data: profile } = await sb
    .from("profiles")
    .select("trial_started_at")
    .eq("id", userId)
    .maybeSingle();

  if (!profile?.trial_started_at && subscription.status === "trialing") {
    updates.trial_started_at = new Date(
      subscription.trial_start ? subscription.trial_start * 1000 : Date.now(),
    ).toISOString();
  }

  const { error } = await sb.from("profiles").update(updates).eq("id", userId);
  if (error) throw new Error(error.message);
}

export async function markProfileSubscriptionStatus(
  sb: SupabaseClient,
  userId: string,
  subscriptionStatus: string,
  customerId?: string,
): Promise<void> {
  const updates: Record<string, string> = { subscription_status: subscriptionStatus };
  if (customerId) updates.stripe_customer_id = customerId;

  const { error } = await sb.from("profiles").update(updates).eq("id", userId);
  if (error) throw new Error(error.message);
}

async function resolveUserIdFromCustomer(
  sb: SupabaseClient,
  customerId: string,
): Promise<string | null> {
  const { data } = await sb
    .from("profiles")
    .select("id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  return data?.id ?? null;
}

function userIdFromMetadata(metadata: Stripe.Metadata | null | undefined): string | null {
  const id = metadata?.supabase_user_id?.trim();
  return id || null;
}

export async function createCheckoutSession(
  sb: SupabaseClient,
  userId: string,
  email: string | undefined,
  plan: "monthly" | "yearly",
): Promise<{ url: string }> {
  const stripe = getStripe();
  const prices = getStripePriceIds();
  const priceId = plan === "monthly" ? prices.monthly : prices.yearly;
  if (!priceId) {
    throw new Error(`STRIPE_PRICE_${plan.toUpperCase()}_MISSING`);
  }

  const profile = await getProfileForBilling(sb, userId);
  if (!profile) throw new Error("PROFILE_NOT_FOUND");

  const appUrl = getAppUrl();
  const eligibleForTrial =
    profile.subscription_status === "none" && !profile.trial_started_at;

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: profile.stripe_customer_id ?? undefined,
    customer_email: profile.stripe_customer_id ? undefined : email,
    client_reference_id: userId,
    metadata: { supabase_user_id: userId },
    line_items: [{ price: priceId, quantity: 1 }],
    subscription_data: {
      ...(eligibleForTrial ? { trial_period_days: 14 } : {}),
      metadata: { supabase_user_id: userId },
    },
    success_url: `${appUrl}/app?checkout=success`,
    cancel_url: `${appUrl}/app?checkout=canceled`,
  });

  if (!session.url) throw new Error("CHECKOUT_URL_MISSING");
  return { url: session.url };
}

export async function createBillingPortalSession(
  sb: SupabaseClient,
  userId: string,
): Promise<{ url: string }> {
  const stripe = getStripe();
  const profile = await getProfileForBilling(sb, userId);
  if (!profile?.stripe_customer_id) {
    throw new Error("STRIPE_CUSTOMER_MISSING");
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: profile.stripe_customer_id,
    return_url: `${getAppUrl()}/app`,
  });

  return { url: session.url };
}

export async function handleStripeWebhookEvent(
  sb: SupabaseClient,
  event: Stripe.Event,
): Promise<void> {
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId =
        userIdFromMetadata(session.metadata) ?? session.client_reference_id ?? null;
      const customerId =
        typeof session.customer === "string" ? session.customer : session.customer?.id;
      const subscriptionId =
        typeof session.subscription === "string"
          ? session.subscription
          : session.subscription?.id;

      if (!userId || !customerId || !subscriptionId) return;

      const stripe = getStripe();
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      await updateProfileFromSubscription(sb, userId, customerId, subscription);
      return;
    }

    case "customer.subscription.updated": {
      const subscription = event.data.object as Stripe.Subscription;
      const userId = userIdFromMetadata(subscription.metadata);
      const customerId =
        typeof subscription.customer === "string"
          ? subscription.customer
          : subscription.customer.id;

      let resolvedUserId = userId;
      if (!resolvedUserId) {
        resolvedUserId = await resolveUserIdFromCustomer(sb, customerId);
      }
      if (!resolvedUserId) return;

      await updateProfileFromSubscription(sb, resolvedUserId, customerId, subscription);
      return;
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId =
        typeof subscription.customer === "string"
          ? subscription.customer
          : subscription.customer.id;

      let userId = userIdFromMetadata(subscription.metadata);
      if (!userId) userId = await resolveUserIdFromCustomer(sb, customerId);
      if (!userId) return;

      const endedAt = subscription.ended_at ?? subscription.canceled_at;
      const endedDuringTrial =
        subscription.trial_end != null &&
        endedAt != null &&
        endedAt <= subscription.trial_end;

      await markProfileSubscriptionStatus(
        sb,
        userId,
        endedDuringTrial ? "expired_trial" : "canceled",
        customerId,
      );
      return;
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      const customerId =
        typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
      if (!customerId) return;

      const userId = await resolveUserIdFromCustomer(sb, customerId);
      if (!userId) return;

      await markProfileSubscriptionStatus(sb, userId, "past_due", customerId);
      return;
    }

    default:
      return;
  }
}
