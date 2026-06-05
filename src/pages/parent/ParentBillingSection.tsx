import React from "react";
import { App, Button, Card, Space, Typography } from "antd";
import { CheckCircleFilled, CloseCircleFilled } from "@ant-design/icons";
import type { Session } from "@supabase/supabase-js";
import {
  fetchBillingConfig,
  openBillingPortal,
  startCheckout,
  type BillingConfig,
} from "../../api/billing";
import type { ParentProfile } from "../../auth/authTypes";
import {
  canShowCheckout,
  isSubscriptionActive,
  subscriptionStatusLabel,
  trialDaysRemaining,
} from "./billingUtils";

type Props = {
  session: Session | null;
  profile: ParentProfile;
  onProfileChange?: () => void;
};

export function ParentBillingSection({ session, profile, onProfileChange }: Props) {
  const { message } = App.useApp();
  const [config, setConfig] = React.useState<BillingConfig | null>(null);
  const [configLoadFailed, setConfigLoadFailed] = React.useState(false);
  const [loading, setLoading] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!session) return;
    setConfigLoadFailed(false);
    void fetchBillingConfig(session)
      .then((c) => {
        setConfig(c);
        setConfigLoadFailed(false);
      })
      .catch(() => {
        setConfigLoadFailed(true);
        setConfig({ stripeEnabled: false, prices: { monthly: false, yearly: false } });
      });
  }, [session]);

  async function handleCheckout(plan: "monthly" | "yearly") {
    if (!session) return;
    setLoading(plan);
    try {
      const url = await startCheckout(session, plan);
      window.location.href = url;
    } catch (e) {
      message.error(e instanceof Error ? e.message : String(e));
      setLoading(null);
    }
  }

  async function handlePortal() {
    if (!session) return;
    setLoading("portal");
    try {
      const url = await openBillingPortal(session);
      window.location.href = url;
    } catch (e) {
      message.error(e instanceof Error ? e.message : String(e));
      setLoading(null);
    }
  }

  const daysLeft =
    profile.subscription_status === "trialing"
      ? trialDaysRemaining(profile.trial_started_at)
      : null;

  const showSubscribe =
    config?.stripeEnabled && canShowCheckout(profile.subscription_status);
  const showPortal = config?.stripeEnabled && Boolean(profile.stripe_customer_id);
  const isTrialing = profile.subscription_status === "trialing";
  const subscriptionActive = isSubscriptionActive(
    profile.subscription_status,
    profile.trial_started_at,
  );

  return (
    <Card
      title={
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          {subscriptionActive ? (
            <CheckCircleFilled style={{ color: "#00C875", fontSize: 16 }} aria-hidden />
          ) : (
            <CloseCircleFilled style={{ color: "#E2445C", fontSize: 16 }} aria-hidden />
          )}
          <span>Abonnement</span>
        </span>
      }
      style={{ borderRadius: 10 }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <Typography.Text>
          Statut : <strong>{subscriptionStatusLabel(profile.subscription_status)}</strong>
        </Typography.Text>
        {daysLeft !== null ? (
          <Typography.Text type="secondary">
            {daysLeft > 0
              ? `${daysLeft} jour${daysLeft > 1 ? "s" : ""} restant${daysLeft > 1 ? "s" : ""} sur l’essai`
              : "Essai terminé — abonne-toi pour continuer"}
          </Typography.Text>
        ) : null}
        {isTrialing && showSubscribe ? (
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            Tu peux t&apos;abonner avant la fin de l&apos;essai — la facturation démarre dès
            l&apos;inscription.
          </Typography.Text>
        ) : null}
        {configLoadFailed ? (
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            Impossible de joindre l&apos;API de facturation. En local, lance{" "}
            <Typography.Text code>npm run server:dev</Typography.Text> (port 3001) à côté de Vite,
            puis recharge la page.
          </Typography.Text>
        ) : !config?.stripeEnabled ? (
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            Stripe n&apos;est pas configuré sur ce serveur : ajoute{" "}
            <Typography.Text code>STRIPE_SECRET_KEY</Typography.Text>,{" "}
            <Typography.Text code>STRIPE_PRICE_MONTHLY</Typography.Text> et{" "}
            <Typography.Text code>STRIPE_PRICE_YEARLY</Typography.Text> dans{" "}
            <Typography.Text code>.env</Typography.Text>, puis redémarre l&apos;API (
            <Typography.Text code>npm run server:dev</Typography.Text>). Voir{" "}
            <Typography.Text code>docs/etape-0-comptes-et-outils.md</Typography.Text>.
          </Typography.Text>
        ) : null}
        <Space wrap>
          {showSubscribe && config?.prices.monthly ? (
            <Button
              type="primary"
              loading={loading === "monthly"}
              onClick={() => void handleCheckout("monthly")}
            >
              S&apos;abonner (mensuel)
            </Button>
          ) : null}
          {showSubscribe && config?.prices.yearly ? (
            <Button loading={loading === "yearly"} onClick={() => void handleCheckout("yearly")}>
              S&apos;abonner (annuel)
            </Button>
          ) : null}
          {showPortal ? (
            <Button loading={loading === "portal"} onClick={() => void handlePortal()}>
              Gérer mon abonnement
            </Button>
          ) : null}
          {onProfileChange ? (
            <Button type="link" style={{ padding: 0 }} onClick={() => void onProfileChange()}>
              Actualiser le statut
            </Button>
          ) : null}
        </Space>
      </div>
    </Card>
  );
}
