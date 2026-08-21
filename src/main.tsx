import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import { App as AntdApp, ConfigProvider, theme } from "antd";
import "antd/dist/reset.css";
import "./styles/figma-palette.css";
import "./styles/global.css";
import { App } from "./App";
import { isHashRouterBuild } from "./appMode";
import { BreadcrumbProvider } from "./breadcrumbContext";
import { ErrorBoundary } from "./ErrorBoundary";
import { clearChunkReloadFlag } from "./lazyWithRetry";

clearChunkReloadFlag();

window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  try {
    if (sessionStorage.getItem("lexigo-chunk-reload") !== "1") {
      sessionStorage.setItem("lexigo-chunk-reload", "1");
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
});

const PlayRouter = isHashRouterBuild() ? HashRouter : BrowserRouter;
const routerBasename = (() => {
  const b = import.meta.env.BASE_URL ?? "/";
  const trimmed = b.replace(/\/$/, "");
  if (trimmed === "" || trimmed === "/" || trimmed === "." || trimmed === "./") return undefined;
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
})();

const rootEl = document.getElementById("root");
if (!rootEl) {
  document.body.innerHTML =
    "<p style=\"font-family:system-ui;padding:24px;\">Élément #root introuvable. Vérifie index.html.</p>";
} else {
  ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: "#6161FF",
          colorText: "#323338",
          colorTextSecondary: "#676879",
          colorBorder: "#E6E9EF",
          borderRadius: 12,
          fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
        },
      }}
    >
      <AntdApp message={{ top: 84, maxCount: 4 }}>
        <BreadcrumbProvider>
          <PlayRouter basename={routerBasename}>
            <ErrorBoundary>
              <App />
            </ErrorBoundary>
          </PlayRouter>
        </BreadcrumbProvider>
      </AntdApp>
    </ConfigProvider>
  </React.StrictMode>,
  );
}

