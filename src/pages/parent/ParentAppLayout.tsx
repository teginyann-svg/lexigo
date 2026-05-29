import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Button, Layout, Space, Typography } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { PARENT_APP_PATH, PARENT_CHILDREN_PATH } from "../../routes/appPaths";

export function ParentAppLayout() {
  const { user, profile, signOut } = useParentAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSignOut() {
    await signOut();
    navigate("/login", { replace: true });
  }

  const navLink = (to: string, label: string) => {
    const active = location.pathname === to || (to !== PARENT_APP_PATH && location.pathname.startsWith(to));
    return (
      <Link
        to={to}
        style={{
          fontSize: 14,
          color: active ? "#6161FF" : "#676879",
          fontWeight: active ? 600 : 400,
        }}
      >
        {label}
      </Link>
    );
  };

  return (
    <Layout style={{ minHeight: "100vh", background: "#F6F7FB" }}>
      <Layout.Header
        style={{
          background: "#ffffff",
          borderBottom: "1px solid #E6E9EF",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Space size="middle">
          <Typography.Text strong style={{ fontSize: 16, color: "#323338" }}>
            Lexigo
          </Typography.Text>
          {navLink(PARENT_APP_PATH, "Tableau de bord")}
          {navLink(PARENT_CHILDREN_PATH, "Enfants")}
        </Space>
        <Space size="middle">
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            {user?.email}
          </Typography.Text>
          <Button icon={<LogoutOutlined />} onClick={() => void handleSignOut()}>
            Déconnexion
          </Button>
        </Space>
      </Layout.Header>
      <Layout.Content style={{ padding: "24px 16px", maxWidth: 960, margin: "0 auto", width: "100%" }}>
        {profile && profile.subscription_status === "trialing" && profile.trial_started_at && (
          <Typography.Paragraph type="secondary" style={{ marginBottom: 16 }}>
            Essai gratuit · depuis le {new Date(profile.trial_started_at).toLocaleDateString("fr-CH")}
          </Typography.Paragraph>
        )}
        <Outlet />
        <div style={{ marginTop: 32, paddingTop: 16, borderTop: "1px solid #E6E9EF" }}>
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            <Link to="/">Accueil jeu</Link>
            {" · "}
            <Link to="/admin">Administration listes</Link>
          </Typography.Text>
        </div>
      </Layout.Content>
    </Layout>
  );
}
