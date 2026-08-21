import { Link, Outlet } from "react-router-dom";
import { Layout, Typography } from "antd";
import { SkoliaLogoLink } from "../../components/SkoliaLogoLink";
import { SKOLIA_NAME } from "../../brand";
import { PARENT_LOGIN_PATH } from "../../routes/appPaths";

export function ParentAuthShell() {
  return (
    <Layout
      style={{
        minHeight: "100vh",
        background: "#F6F7FB",
      }}
    >
      <Layout.Content
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px 16px",
        }}
      >
        <div className="lexigo-parent-auth-brand">
          <SkoliaLogoLink to="/" />
          <Typography.Text type="secondary" className="lexigo-parent-auth-brand-tagline">
            Espace parents
          </Typography.Text>
        </div>
        <Outlet />
        <Typography.Text type="secondary" style={{ marginTop: 32, fontSize: 13 }}>
          <Link to="/" style={{ color: "#676879" }}>
            Retour à {SKOLIA_NAME}
          </Link>
          {" · "}
          <Link to={PARENT_LOGIN_PATH} style={{ color: "#676879" }}>
            Connexion
          </Link>
        </Typography.Text>
      </Layout.Content>
    </Layout>
  );
}
