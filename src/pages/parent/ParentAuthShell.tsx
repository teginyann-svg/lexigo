import { Link, Outlet } from "react-router-dom";
import { Layout, Typography } from "antd";
import { LEXIGO_NAME, SKOLIA_NAME } from "../../brand";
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
        <div style={{ width: "100%", maxWidth: 420, marginBottom: 24 }}>
          <Typography.Title level={3} style={{ margin: 0, textAlign: "center", color: "#323338" }}>
            {SKOLIA_NAME}
          </Typography.Title>
          <Typography.Text type="secondary" style={{ display: "block", textAlign: "center", marginTop: 4 }}>
            Espace parent · {LEXIGO_NAME}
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
