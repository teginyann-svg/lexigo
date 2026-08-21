import { Link } from "react-router-dom";
import { Alert, Button } from "antd";
import type { ParentProfile } from "../../auth/authTypes";
import { PARENT_SUBSCRIBE_PATH } from "../../routes/appPaths";
import { shouldShowSubscribePage, trialDaysRemaining } from "./billingUtils";

type Props = {
  profile: ParentProfile;
};

export function TrialBanner({ profile }: Props) {
  if (profile.subscription_status === "active") return null;

  if (profile.subscription_status === "trialing" && profile.trial_started_at) {
    const days = trialDaysRemaining(profile.trial_started_at);
    if (days !== null && days > 0) {
      const urgent = days <= 3;
      const lastDay = days === 1;
      const message = lastDay
        ? "Dernier jour d'essai — abonne-toi pour que ton enfant continue à réviser"
        : urgent
          ? `Essai gratuit — plus que ${days} jours — pense à t'abonner`
          : `Essai gratuit — ${days} jour${days > 1 ? "s" : ""} restant${days > 1 ? "s" : ""}`;

      return (
        <Alert
          type={urgent ? "warning" : "info"}
          showIcon
          style={{ marginBottom: 16, borderRadius: 8 }}
          message={message}
          action={
            urgent ? (
              <Link to={PARENT_SUBSCRIBE_PATH}>
                <Button size="small" type="primary">
                  S&apos;abonner
                </Button>
              </Link>
            ) : undefined
          }
        />
      );
    }
  }

  if (!shouldShowSubscribePage(profile.subscription_status, profile.trial_started_at)) {
    return null;
  }

  return (
    <Alert
      type="warning"
      showIcon
      style={{ marginBottom: 16, borderRadius: 8 }}
      message="Essai terminé — abonne-toi pour que ton enfant continue à réviser"
      action={
        <Link to={PARENT_SUBSCRIBE_PATH}>
          <Button size="small" type="primary">
            S&apos;abonner
          </Button>
        </Link>
      }
    />
  );
}
