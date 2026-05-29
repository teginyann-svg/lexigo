import { Navigate, Outlet } from "react-router-dom";
import { Spin } from "antd";
import { useParentAuth } from "./ParentAuthContext";
import { PARENT_APP_PATH } from "../routes/appPaths";

/** Redirige vers /app si déjà connecté (pages login/signup). */
export function RedirectIfAuthed() {
  const { user, loading } = useParentAuth();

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

  if (user) {
    return <Navigate to={PARENT_APP_PATH} replace />;
  }

  return <Outlet />;
}
