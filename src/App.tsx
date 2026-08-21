import React, { Suspense } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { App as AntdApp, Spin } from "antd";
import { AppLayout } from "./AppLayout";
import { UserAppShell } from "./UserAppShell";
import { ParentAuthProvider } from "./auth/ParentAuthContext";
import { ChildSessionProvider } from "./auth/ChildSessionContext";
import { HouseholdSync } from "./auth/HouseholdSync";
import { RequireParentAuth } from "./auth/RequireParentAuth";
import { RequireChildSession } from "./auth/RequireChildSession";
import { RedirectIfAuthed } from "./auth/RedirectIfAuthed";
import { isGameOnlyBuild } from "./appMode";
import { lazyWithRetry } from "./lazyWithRetry";
import {
  ADMIN_HOME_PATH,
  PARENT_APP_PATH,
  PARENT_SUBSCRIBE_PATH,
  PARENT_CHILDREN_NEW_PATH,
  PARENT_CHILDREN_PATH,
  PARENT_FORGOT_PASSWORD_PATH,
  PARENT_LOGIN_PATH,
  PARENT_RESET_PASSWORD_PATH,
  PARENT_SIGNUP_PATH,
  CHILD_SELECT_PATH,
  USER_HOME_PATH,
  adminListEditPath,
  isAdminAreaAvailable,
} from "./routes/appPaths";

const HomePage = lazyWithRetry(() => import("./pages/HomePage").then((m) => ({ default: m.HomePage })));
const GameHomePage = lazyWithRetry(() =>
  import("./pages/GameHomePage").then((m) => ({ default: m.GameHomePage })),
);
const ListEditPage = lazyWithRetry(() =>
  import("./pages/ListEditPage").then((m) => ({ default: m.ListEditPage })),
);
const PlayDefiPage = lazyWithRetry(() =>
  import("./pages/play/PlayDefiPage").then((m) => ({ default: m.PlayDefiPage })),
);
const PlaySwipePage = lazyWithRetry(() =>
  import("./pages/play/PlaySwipePage").then((m) => ({ default: m.PlaySwipePage })),
);
const ParentLoginPage = lazyWithRetry(() =>
  import("./pages/parent/ParentLoginPage").then((m) => ({ default: m.ParentLoginPage })),
);
const ParentSignupPage = lazyWithRetry(() =>
  import("./pages/parent/ParentSignupPage").then((m) => ({ default: m.ParentSignupPage })),
);
const ParentForgotPasswordPage = lazyWithRetry(() =>
  import("./pages/parent/ParentForgotPasswordPage").then((m) => ({ default: m.ParentForgotPasswordPage })),
);
const ParentResetPasswordPage = lazyWithRetry(() =>
  import("./pages/parent/ParentResetPasswordPage").then((m) => ({ default: m.ParentResetPasswordPage })),
);
const ParentAuthShell = lazyWithRetry(() =>
  import("./pages/parent/ParentAuthShell").then((m) => ({ default: m.ParentAuthShell })),
);
const ParentAppLayout = lazyWithRetry(() =>
  import("./pages/parent/ParentAppLayout").then((m) => ({ default: m.ParentAppLayout })),
);
const ParentDashboardPage = lazyWithRetry(() =>
  import("./pages/parent/ParentDashboardPage").then((m) => ({ default: m.ParentDashboardPage })),
);
const ParentChildrenListPage = lazyWithRetry(() =>
  import("./pages/parent/ParentChildrenListPage").then((m) => ({ default: m.ParentChildrenListPage })),
);
const ParentNewChildPage = lazyWithRetry(() =>
  import("./pages/parent/ParentNewChildPage").then((m) => ({ default: m.ParentNewChildPage })),
);
const ChildFlowShell = lazyWithRetry(() =>
  import("./pages/child/ChildFlowShell").then((m) => ({ default: m.ChildFlowShell })),
);
const ChildSelectPage = lazyWithRetry(() =>
  import("./pages/child/ChildSelectPage").then((m) => ({ default: m.ChildSelectPage })),
);
const ChildPinPage = lazyWithRetry(() =>
  import("./pages/child/ChildPinPage").then((m) => ({ default: m.ChildPinPage })),
);
const ChildPlayCatalogPage = lazyWithRetry(() =>
  import("./pages/child/ChildPlayCatalogPage").then((m) => ({ default: m.ChildPlayCatalogPage })),
);
const ParentSubscribePage = lazyWithRetry(() =>
  import("./pages/parent/ParentSubscribePage").then((m) => ({ default: m.ParentSubscribePage })),
);
const RequirePlayAccess = lazyWithRetry(() =>
  import("./pages/play/RequirePlayAccess").then((m) => ({ default: m.RequirePlayAccess })),
);
const FuseeMultiplicationPage = lazyWithRetry(() =>
  import("./pages/math/FuseeMultiplicationPage").then((m) => ({ default: m.FuseeMultiplicationPage })),
);
const FabriqueTablesPage = lazyWithRetry(() =>
  import("./pages/math/FabriqueTablesPage").then((m) => ({ default: m.FabriqueTablesPage })),
);
const DevScreensPage = lazyWithRetry(() =>
  import("./pages/dev/DevScreensPage").then((m) => ({ default: m.DevScreensPage })),
);
const DevFigmaPalettePage = lazyWithRetry(() =>
  import("./pages/dev/DevFigmaPalettePage").then((m) => ({ default: m.DevFigmaPalettePage })),
);

/** Anciens liens `/play/:id` (flashcards) et `/apword/:id` → Swipe. */
function PlaySwipeLegacyRedirect() {
  const { id } = useParams<{ id: string }>();
  if (!id) return <Navigate to={USER_HOME_PATH} replace />;
  return <Navigate to={`/swipe/${encodeURIComponent(id)}`} replace />;
}

function LegacyListEditRedirect() {
  const { id } = useParams<{ id: string }>();
  if (!id) return <Navigate to={ADMIN_HOME_PATH} replace />;
  return <Navigate to={adminListEditPath(id)} replace />;
}

const routeFallback = (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "40vh",
    }}
  >
    <Spin size="large" />
  </div>
);

export function App() {
  const { message } = AntdApp.useApp();

  React.useEffect(() => {
    if (isGameOnlyBuild()) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.metaKey || e.ctrlKey) return;
      const key = e.key?.toLowerCase?.() ?? "";
      if (key !== "y" && e.code !== "KeyY") return;

      e.preventDefault();
      e.stopPropagation();

      message.info("Export projet…", 1);
      void (async () => {
        try {
          const res = await fetch("/api/admin/export-desktop", { method: "POST" });
          if (!res.ok) {
            const t = await res.text().catch(() => "");
            if (res.status === 403) {
              message.warning(
                "Export projet désactivé. Active `LEXIGO_ENABLE_PROJECT_EXPORT=1` dans `.env` puis redémarre le serveur.",
              );
              return;
            }
            message.warning(`Export projet: ${res.status}${t ? ` — ${t}` : ""}`);
            return;
          }
          message.success("Export projet sur le Bureau");
        } catch (err) {
          message.warning(`Export projet: ${err instanceof Error ? err.message : String(err)}`);
        }
      })();
    };
    document.addEventListener("keydown", onKeyDown, { capture: true });
    return () => document.removeEventListener("keydown", onKeyDown, { capture: true } as any);
  }, [message]);

  const adminArea = isAdminAreaAvailable();

  const playRoutes = (
    <Route element={<RequirePlayAccess />}>
      <Route path="/play/:id" element={<PlaySwipeLegacyRedirect />} />
      <Route path="/defi/:id" element={<PlayDefiPage />} />
      <Route path="/swipe/:id" element={<PlaySwipePage />} />
      <Route path="/apword/:id" element={<PlaySwipeLegacyRedirect />} />
    </Route>
  );

  const adminRoutes = adminArea ? (
    <>
      <Route path={ADMIN_HOME_PATH} element={<HomePage />} />
      <Route path="/admin/list/:id/edit" element={<ListEditPage />} />
      <Route path="/lists" element={<Navigate to={ADMIN_HOME_PATH} replace />} />
      <Route path="/list/:id/edit" element={<LegacyListEditRedirect />} />
    </>
  ) : null;

  return (
    <ParentAuthProvider>
      <ChildSessionProvider>
        <HouseholdSync />
        <Suspense fallback={routeFallback}>
          <Routes>
            <Route element={<ParentAuthShell />}>
              <Route path={PARENT_RESET_PASSWORD_PATH} element={<ParentResetPasswordPage />} />
              <Route element={<RedirectIfAuthed />}>
                <Route path={PARENT_LOGIN_PATH} element={<ParentLoginPage />} />
                <Route path={PARENT_SIGNUP_PATH} element={<ParentSignupPage />} />
                <Route path={PARENT_FORGOT_PASSWORD_PATH} element={<ParentForgotPasswordPage />} />
              </Route>
            </Route>

            <Route element={<RequireParentAuth />}>
              <Route element={<ParentAppLayout />}>
                <Route path={PARENT_APP_PATH} element={<ParentDashboardPage />} />
                <Route path={PARENT_SUBSCRIBE_PATH} element={<ParentSubscribePage />} />
                <Route path={PARENT_CHILDREN_PATH} element={<ParentChildrenListPage />} />
                <Route path={PARENT_CHILDREN_NEW_PATH} element={<ParentNewChildPage />} />
              </Route>
            </Route>

            <Route element={<ChildFlowShell />}>
              <Route path={CHILD_SELECT_PATH} element={<ChildSelectPage />} />
              <Route path="/child/:childId/pin" element={<ChildPinPage />} />
              <Route element={<RequireChildSession />}>
                <Route path="/child/:childId/play" element={<ChildPlayCatalogPage />} />
              </Route>
            </Route>

            <Route element={<UserAppShell />}>
              <Route path={USER_HOME_PATH} element={<GameHomePage />} />
              <Route path="/math/fusee" element={<FuseeMultiplicationPage />} />
              <Route path="/math/fabrique" element={<FabriqueTablesPage />} />
            </Route>
            <Route element={<AppLayout />}>
              {adminRoutes}
              {playRoutes}
            </Route>
            {import.meta.env.DEV ? (
              <>
                <Route path="/dev/screens" element={<DevScreensPage />} />
                <Route path="/dev/palette" element={<DevFigmaPalettePage />} />
              </>
            ) : null}
            <Route path="*" element={<Navigate to={USER_HOME_PATH} replace />} />
          </Routes>
        </Suspense>
      </ChildSessionProvider>
    </ParentAuthProvider>
  );
}
