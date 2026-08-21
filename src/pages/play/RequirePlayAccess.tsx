import { Outlet } from "react-router-dom";
import { Spin } from "antd";
import { useChildSession } from "../../auth/ChildSessionContext";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { usePlayAccess } from "../../hooks/usePlayAccess";
import { PlayPaywallScreen } from "./PlayPaywallScreen";

/** Garde Défi / Swipe — paywall si essai expiré (session enfant ou parent connecté). */
export function RequirePlayAccess() {
  const { session: childSession } = useChildSession();
  const { session: parentSession } = useParentAuth();
  const { loading, canPlay } = usePlayAccess();

  const hasKnownAccount = Boolean(childSession?.childSessionToken || parentSession);

  if (!hasKnownAccount) {
    return <Outlet />;
  }

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: 48 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!canPlay) {
    return <PlayPaywallScreen variant={childSession ? "child" : "parent"} />;
  }

  return <Outlet />;
}
