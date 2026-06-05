import { Navigate } from "react-router-dom";
import { Card, Typography } from "antd";
import { LEXIGO_NAME, SKOLIA_NAME } from "../../brand";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { PARENT_APP_PATH } from "../../routes/appPaths";
import { ParentBillingSection } from "./ParentBillingSection";
import { shouldShowSubscribePage } from "./billingUtils";

export function ParentSubscribePage() {
  const { session, profile, refreshProfile } = useParentAuth();

  if (!profile || !session) {
    return null;
  }

  if (!shouldShowSubscribePage(profile.subscription_status, profile.trial_started_at)) {
    return <Navigate to={PARENT_APP_PATH} replace />;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <section>
        <Typography.Title level={2} style={{ margin: 0 }}>
          Essai terminé
        </Typography.Title>
        <Typography.Paragraph type="secondary" style={{ marginBottom: 0, marginTop: 8 }}>
          Abonne-toi à {SKOLIA_NAME} pour que ton enfant continue à réviser le vocabulaire avec{" "}
          {LEXIGO_NAME}. Tes données et la progression sont conservées.
        </Typography.Paragraph>
      </section>

      <Card style={{ borderRadius: 10 }} bordered={false}>
        <Typography.Paragraph style={{ marginTop: 0 }}>
          Offre <strong>Famille</strong> : jusqu&apos;à 3 enfants, catalogue complet, statistiques
          de révision.
        </Typography.Paragraph>
        <ParentBillingSection
          session={session}
          profile={profile}
          onProfileChange={() => void refreshProfile()}
        />
      </Card>
    </div>
  );
}
