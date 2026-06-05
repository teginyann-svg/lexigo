const TRIAL_DAYS = 14;

export function trialDaysRemaining(trialStartedAt: string | null | undefined): number | null {
  if (!trialStartedAt) return null;
  const start = Date.parse(trialStartedAt);
  if (Number.isNaN(start)) return null;
  const end = start + TRIAL_DAYS * 24 * 60 * 60 * 1000;
  const remaining = Math.ceil((end - Date.now()) / (24 * 60 * 60 * 1000));
  return Math.max(0, remaining);
}

export function subscriptionStatusLabel(status: string): string {
  switch (status) {
    case "trialing":
      return "Essai gratuit";
    case "active":
      return "Actif";
    case "past_due":
      return "Paiement en retard";
    case "canceled":
      return "Annulé";
    case "expired_trial":
      return "Essai terminé";
    default:
      return "Non abonné";
  }
}

/** Abonnement ou essai encore valide (accès actif). */
export function isSubscriptionActive(
  status: string,
  trialStartedAt: string | null | undefined,
): boolean {
  if (status === "active") return true;
  if (status === "trialing") {
    const days = trialDaysRemaining(trialStartedAt);
    return days === null || days > 0;
  }
  return false;
}

export function needsSubscription(status: string): boolean {
  return (
    status === "none" ||
    status === "expired_trial" ||
    status === "canceled" ||
    status === "past_due"
  );
}

/** Écran /app/subscribe et bannière paywall. */
export function shouldShowSubscribePage(
  status: string,
  trialStartedAt: string | null | undefined,
): boolean {
  if (status === "active") return false;
  if (needsSubscription(status)) return true;
  if (status === "trialing") {
    const days = trialDaysRemaining(trialStartedAt);
    return days !== null && days <= 0;
  }
  return false;
}

/** Affiche checkout Stripe (essai app en cours, essai terminé, ou jamais abonné). */
export function canShowCheckout(status: string): boolean {
  if (status === "active") return false;
  return needsSubscription(status) || status === "trialing";
}
