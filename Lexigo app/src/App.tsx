import React, { Suspense } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { App as AntdApp, Spin } from "antd";
import { AppLayout } from "./AppLayout";
import { UserAppShell } from "./UserAppShell";
import { isGameOnlyBuild } from "./appMode";
import { lazyWithRetry } from "./lazyWithRetry";
import {
  ADMIN_HOME_PATH,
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
    <>
      <Route path="/play/:id" element={<PlaySwipeLegacyRedirect />} />
      <Route path="/defi/:id" element={<PlayDefiPage />} />
      <Route path="/swipe/:id" element={<PlaySwipePage />} />
      <Route path="/apword/:id" element={<PlaySwipeLegacyRedirect />} />
    </>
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
    <Suspense fallback={routeFallback}>
      <Routes>
        <Route element={<UserAppShell />}>
          <Route path={USER_HOME_PATH} element={<GameHomePage />} />
        </Route>
        <Route element={<AppLayout />}>
          {adminRoutes}
          {playRoutes}
        </Route>
        <Route path="*" element={<Navigate to={USER_HOME_PATH} replace />} />
      </Routes>
    </Suspense>
  );
}
