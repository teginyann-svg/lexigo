import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import React from "react";
import { Button, Layout, Typography } from "antd";
import { LogoutOutlined, PlayCircleOutlined } from "@ant-design/icons";
import { SkoliaLogoLink } from "../../components/SkoliaLogoLink";
import { SKOLIA_NAME } from "../../brand";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { CHILD_SELECT_PATH, PARENT_APP_PATH, PARENT_CHILDREN_PATH } from "../../routes/appPaths";
import { TrialBanner } from "./TrialBanner";

export function ParentAppLayout() {
  const { user, profile, signOut, refreshProfile } = useParentAuth();
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("checkout") === "success") {
      void refreshProfile();
      params.delete("checkout");
      const next = params.toString();
      navigate(
        { pathname: location.pathname, search: next ? `?${next}` : "" },
        { replace: true },
      );
    }
  }, [location.pathname, location.search, navigate, refreshProfile]);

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
      <Layout.Header className="lexigo-account-shell-header">
        <div className="lexigo-account-shell-header-inner">
          <div className="lexigo-account-shell-header-start">
            <SkoliaLogoLink to={PARENT_APP_PATH} className="lexigo-account-shell-logo" />
            <nav className="lexigo-account-shell-nav" aria-label="Espace parent">
              {navLink(PARENT_APP_PATH, "Tableau de bord")}
              {navLink(PARENT_CHILDREN_PATH, "Enfants")}
            </nav>
          </div>
          <div className="lexigo-account-shell-header-end">
            <Typography.Text type="secondary" className="lexigo-account-shell-email">
              {user?.email}
            </Typography.Text>
            <Link to={CHILD_SELECT_PATH}>
              <Button type="primary" icon={<PlayCircleOutlined />}>
                Réviser
              </Button>
            </Link>
            <Button icon={<LogoutOutlined />} onClick={() => void handleSignOut()}>
              Déconnexion
            </Button>
          </div>
        </div>
      </Layout.Header>
      <Layout.Content style={{ padding: "24px 16px", maxWidth: 960, margin: "0 auto", width: "100%" }}>
        {profile ? <TrialBanner profile={profile} /> : null}
        <Outlet />
        <div style={{ marginTop: 32, paddingTop: 16, borderTop: "1px solid #E6E9EF" }}>
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            <Link to="/">Accueil {SKOLIA_NAME}</Link>
            {" · "}
            <Link to="/admin">Administration listes</Link>
          </Typography.Text>
        </div>
      </Layout.Content>
    </Layout>
  );
}
