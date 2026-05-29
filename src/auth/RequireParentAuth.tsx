import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Spin } from "antd";
import { useParentAuth } from "./ParentAuthContext";
import { PARENT_LOGIN_PATH } from "../routes/appPaths";

export function RequireParentAuth() {
  const { user, loading } = useParentAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "50vh",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to={PARENT_LOGIN_PATH} replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
