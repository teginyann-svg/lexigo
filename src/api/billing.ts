import type { Session } from "@supabase/supabase-js";

export type BillingConfig = {
  stripeEnabled: boolean;
  prices: { monthly: boolean; yearly: boolean };
};

function authHeaders(session: Session): HeadersInit {
  return {
    Authorization: `Bearer ${session.access_token}`,
    "Content-Type": "application/json",
  };
}

export async function fetchBillingConfig(session: Session): Promise<BillingConfig> {
  const res = await fetch("/api/me/billing/config", { headers: authHeaders(session) });
  if (!res.ok) throw new Error(`Config facturation (${res.status})`);
  return (await res.json()) as BillingConfig;
}

export async function startCheckout(
  session: Session,
  plan: "monthly" | "yearly",
): Promise<string> {
  const res = await fetch("/api/me/billing/checkout", {
    method: "POST",
    headers: authHeaders(session),
    body: JSON.stringify({ plan }),
  });
  const body = (await res.json().catch(() => null)) as { url?: string; message?: string } | null;
  if (!res.ok) {
    throw new Error(body?.message ?? `Checkout (${res.status})`);
  }
  if (!body?.url) throw new Error("URL de paiement manquante");
  return body.url;
}

export async function openBillingPortal(session: Session): Promise<string> {
  const res = await fetch("/api/me/billing/portal", {
    method: "POST",
    headers: authHeaders(session),
  });
  const body = (await res.json().catch(() => null)) as { url?: string; message?: string } | null;
  if (!res.ok) {
    throw new Error(body?.message ?? `Portail (${res.status})`);
  }
  if (!body?.url) throw new Error("URL portail manquante");
  return body.url;
}

export async function fetchPlayAccessParent(session: Session): Promise<{
  canPlay: boolean;
  reason?: string;
  trialEndsAt?: string;
}> {
  const res = await fetch("/api/me/access", { headers: authHeaders(session) });
  if (!res.ok) throw new Error(`Accès (${res.status})`);
  return (await res.json()) as { canPlay: boolean; reason?: string; trialEndsAt?: string };
}
