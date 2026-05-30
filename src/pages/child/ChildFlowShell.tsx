import { Link, Outlet, useNavigate } from "react-router-dom";
import { Button, Layout, Typography } from "antd";
import { useChildSession } from "../../auth/ChildSessionContext";
import { LEXIGO_REVISION_LABEL } from "../../brand";
import { CHILD_SELECT_PATH, USER_HOME_PATH } from "../../routes/appPaths";

export function ChildFlowShell() {
  const { session, clearSession } = useChildSession();
  const navigate = useNavigate();

  function handleQuit() {
    clearSession();
    navigate(CHILD_SELECT_PATH, { replace: true });
  }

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
        <Typography.Text strong style={{ fontSize: 16, color: "#323338" }}>
          {LEXIGO_REVISION_LABEL}
        </Typography.Text>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {session?.displayName ? (
            <Typography.Text type="secondary" style={{ fontSize: 13 }}>
              {session.displayName}
            </Typography.Text>
          ) : null}
          <Button onClick={handleQuit}>Quitter</Button>
        </div>
      </Layout.Header>
      <Layout.Content style={{ padding: "24px 16px", maxWidth: 720, margin: "0 auto", width: "100%" }}>
        <Outlet />
        <div style={{ marginTop: 32, paddingTop: 16, borderTop: "1px solid #E6E9EF" }}>
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            <Link to={CHILD_SELECT_PATH}>Changer d&apos;enfant</Link>
            {" · "}
            <Link to={USER_HOME_PATH}>Accueil</Link>
          </Typography.Text>
        </div>
      </Layout.Content>
    </Layout>
  );
}
