import { Link } from "react-router-dom";
import { Button, Card, Typography } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { LEXIGO_NAME, SKOLIA_NAME } from "../../brand";
import { CHILD_SELECT_PATH, PARENT_APP_PATH, PARENT_SUBSCRIBE_PATH } from "../../routes/appPaths";

type Props = {
  variant: "child" | "parent";
};

export function PlayPaywallScreen({ variant }: Props) {
  const isChild = variant === "child";

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        padding: "32px 16px",
      }}
    >
      <Card
        style={{ maxWidth: 420, width: "100%", borderRadius: 10, textAlign: "center" }}
        bordered={false}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
          <LockOutlined style={{ fontSize: 48, color: "#676879" }} />
          <Typography.Title level={3} style={{ margin: 0 }}>
            {isChild ? "Révision en pause" : "Essai terminé"}
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            {isChild
              ? `Demande à ton parent de s’abonner à ${SKOLIA_NAME} pour continuer avec ${LEXIGO_NAME}.`
              : `Ton essai gratuit ${SKOLIA_NAME} est terminé. Abonne-toi pour débloquer les modules pour tes enfants.`}
          </Typography.Paragraph>
          {isChild ? (
            <Link to={CHILD_SELECT_PATH}>
              <Button type="primary">Retour</Button>
            </Link>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
              <Link to={PARENT_SUBSCRIBE_PATH}>
                <Button type="primary" block size="large">
                  Voir les offres
                </Button>
              </Link>
              <Link to={PARENT_APP_PATH}>
                <Button block>Espace parent</Button>
              </Link>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
