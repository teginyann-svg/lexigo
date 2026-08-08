import { Link, useNavigate } from "react-router-dom";
import { Button, Card, Empty, Typography } from "antd";
import { getActiveHouseholdChildren } from "../../auth/householdStorage";
import { formatHarmosYear } from "../parent/childConstants";
import { childPinPath, PARENT_LOGIN_PATH } from "../../routes/appPaths";
import React from "react";

export function ChildSelectPage() {
  const navigate = useNavigate();
  const [children, setChildren] = React.useState(() => getActiveHouseholdChildren());

  React.useEffect(() => {
    setChildren(getActiveHouseholdChildren());
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <section>
        <Typography.Title level={2} style={{ margin: 0 }}>
          Je suis un(e) élève
        </Typography.Title>
        <Typography.Text type="secondary">
          Choisis ton prénom, puis entre ton PIN.
        </Typography.Text>
      </section>

      {children.length === 0 ? (
        <Card style={{ borderRadius: 10 }}>
          <Empty description="Cet appareil n’est pas encore configuré">
            <Typography.Paragraph type="secondary" style={{ maxWidth: 360, margin: "0 auto 16px" }}>
              Un parent doit se connecter <strong>une fois</strong> sur cette tablette pour enregistrer les
              profils enfants.
            </Typography.Paragraph>
            <Link to={PARENT_LOGIN_PATH}>
              <Button type="primary">Connexion parent</Button>
            </Link>
          </Empty>
        </Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {children.map((child) => (
            <Card key={child.id} style={{ borderRadius: 10 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 16,
                }}
              >
                <div>
                  <Typography.Text strong style={{ fontSize: 18 }}>
                    {child.display_name}
                  </Typography.Text>
                  <Typography.Text type="secondary" style={{ display: "block", marginTop: 4 }}>
                    {formatHarmosYear(child.harmos_year)}
                  </Typography.Text>
                </div>
                <Button type="primary" size="large" onClick={() => navigate(childPinPath(child.id))}>
                  Continuer
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
