import { Navigate, Outlet, useParams } from "react-router-dom";
import { useChildSession } from "./ChildSessionContext";
import { CHILD_SELECT_PATH, childPinPath } from "../routes/appPaths";

export function RequireChildSession() {
  const { childId } = useParams<{ childId: string }>();
  const { isSessionForChild } = useChildSession();

  if (!childId || !isSessionForChild(childId)) {
    if (!childId) return <Navigate to={CHILD_SELECT_PATH} replace />;
    return <Navigate to={childPinPath(childId)} replace />;
  }

  return <Outlet />;
}
