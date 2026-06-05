import React from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Breadcrumb, Button, Dropdown, Layout, Menu, Tooltip, Typography } from "antd";
import type { MenuProps } from "antd";
import { HomeOutlined, MenuOutlined } from "@ant-design/icons";
import { SKOLIA_NAME, SKOLIA_SITE_DOMAIN } from "./brand";
import { useBreadcrumbOverride } from "./breadcrumbContext";
import { AdminNavAvatar } from "./components/AdminNavAvatar";
import {
  ADMIN_HOME_PATH,
  USER_HOME_PATH,
  isAdminAreaAvailable,
  isAdminPath,
} from "./routes/appPaths";
import { bundledPublicUrl } from "./bundledPublicUrl";
import {
  isDefiPlayPath,
  isSwipePlayPath,
  playModeKeyFromPath,
  playVocabListIdFromPath,
} from "./pages/play/playModes";
import { vocabGamesByCategory } from "./gameCatalog";
import { DevScreensFooterLink } from "./dev/DevScreensFooterLink";

export function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;
  const { override } = useBreadcrumbOverride();
  const year = new Date().getFullYear();
  const version = typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "";
  const userHomePath = USER_HOME_PATH;
  const isAdminRoute = isAdminPath(pathname);

  const crumbsHomePath = isAdminRoute ? ADMIN_HOME_PATH : userHomePath;
  const crumbsHomeLabel = isAdminRoute ? "Administration" : "Accueil utilisateur";

  const crumbs: { title: React.ReactNode }[] = [
    {
      title: (
        <Tooltip title={crumbsHomeLabel}>
          <Link to={crumbsHomePath} aria-label={crumbsHomeLabel}>
            <HomeOutlined />
          </Link>
        </Tooltip>
      ),
    },
  ];
  if (pathname.startsWith("/admin/list/") && pathname.endsWith("/edit")) {
    crumbs.push({ title: "Administration" });
    crumbs.push({ title: override.listEditTitle?.trim() ? override.listEditTitle : "Votre liste de vocabulaire" });
  } else if (isAdminRoute) {
    crumbs.push({ title: "Administration" });
  }

  const isPlayRoute = isDefiPlayPath(pathname) || isSwipePlayPath(pathname);
  const playListId = isPlayRoute ? playVocabListIdFromPath(pathname) : undefined;
  const playModeKey = isPlayRoute ? playModeKeyFromPath(pathname) : undefined;
  const isDefiPlayRoute = isDefiPlayPath(pathname);
  const isSwipePlayRoute = isSwipePlayPath(pathname);

  const breadcrumbSeparator = <span className="lexigo-app-breadcrumb-separator-dot" aria-hidden />;

  const playNavMenuItems = React.useMemo<MenuProps["items"]>(
    () =>
      vocabGamesByCategory().map((section) => ({
        type: "group" as const,
        label: section.label,
        children: section.games.map((game) => ({
          key: game.key,
          label: game.label,
        })),
      })),
    [],
  );

  const onPlayNavMenuClick: MenuProps["onClick"] = (info) => {
    if (!playListId) return;
    if (info.key === "defi") {
      navigate(`/defi/${encodeURIComponent(playListId)}`);
      return;
    }
    if (info.key === "swipe") {
      navigate(`/swipe/${encodeURIComponent(playListId)}`);
    }
  };

  return (
    <Layout
      className={
        isPlayRoute
          ? "lexigo-app-shell lexigo-app-shell--play"
          : "lexigo-app-shell lexigo-app-shell--backend"
      }
    >
      <Layout.Header
        className="lexigo-app-header"
        style={{
          position: "relative",
          zIndex: 10,
          height: 64,
          padding: 0,
          lineHeight: "normal",
          background: "transparent",
          borderBottom: "none",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 0,
            background: isPlayRoute ? "#08090a" : "#ffffff",
            borderBottom: isPlayRoute ? "none" : "1px solid #E6E9EF",
          }}
        />

        <div
          className="lexigo-app-header-inner"
          style={{
            position: "relative",
            zIndex: 2,
            height: 64,
            paddingInline: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              flex: 1,
              minWidth: 0,
            }}
          >
            {!isPlayRoute && isAdminRoute ? (
              <Link to={ADMIN_HOME_PATH} className="lexigo-app-header-brand" aria-label={`${SKOLIA_NAME} — administration`}>
                {SKOLIA_NAME}
              </Link>
            ) : null}
            <div style={{ flex: 1, minWidth: 0 }}>
              {isPlayRoute && playListId ? (
                <>
                  {isSwipePlayRoute ? (
                    <Tooltip title="Accueil utilisateur">
                      <Link
                        to={userHomePath}
                        aria-label="Accueil utilisateur"
                        className="lexigo-app-header-play-home"
                      >
                        <HomeOutlined />
                      </Link>
                    </Tooltip>
                  ) : null}
                  <Menu
                    mode="horizontal"
                    className="lexigo-app-header-nav-menu lexigo-app-header-nav-menu--play lexigo-app-header-nav-menu--play-desktop"
                    disabledOverflow
                    selectable
                    selectedKeys={playModeKey ? [playModeKey] : []}
                    items={playNavMenuItems}
                    onClick={onPlayNavMenuClick}
                  />
                  <Dropdown
                    className="lexigo-app-header-play-menu-mobile"
                    menu={{
                      items: playNavMenuItems,
                      selectable: true,
                      selectedKeys: playModeKey ? [playModeKey] : [],
                      onClick: onPlayNavMenuClick,
                    }}
                    trigger={["click"]}
                    placement="bottomLeft"
                  >
                    <Button
                      type="text"
                      icon={<MenuOutlined />}
                      aria-label="Modes de jeu"
                      className="lexigo-app-header-play-menu-trigger"
                    />
                  </Dropdown>
                </>
              ) : (
                <Breadcrumb items={crumbs} separator={breadcrumbSeparator} />
              )}
            </div>
          </div>
          {isAdminAreaAvailable() ? (
            <AdminNavAvatar variant={isPlayRoute ? "play" : "admin"} />
          ) : null}
        </div>

        {isPlayRoute && !isSwipePlayRoute ? (
          <Link
            to={userHomePath}
            style={{
              position: "absolute",
              left: "50%",
              top: "100%",
              transform: "translate(-50%, calc(-50% - 10px))",
              zIndex: 100,
              display: "flex",
              alignItems: "center",
              lineHeight: 0,
            }}
            aria-label="WordChest — listes"
          >
            <img
              src={bundledPublicUrl("assets/menu/wordchest-logo.png")}
              alt="WordChest"
              style={{
                height: 68,
                width: "auto",
                maxWidth: "min(192px, 48vw)",
                objectFit: "contain",
                display: "block",
              }}
            />
          </Link>
        ) : null}
      </Layout.Header>

      <Layout.Content
        className={
          isDefiPlayRoute
            ? "lexigo-app-content lexigo-app-content--play lexigo-app-content--defi"
            : isSwipePlayRoute
              ? "lexigo-app-content lexigo-app-content--play lexigo-app-content--swipe"
              : "lexigo-app-content"
        }
        style={
          isDefiPlayRoute
            ? {
                backgroundColor: "#0f1424",
                backgroundImage: `url(${bundledPublicUrl("assets/play/background-night.png")})`,
              }
            : isSwipePlayRoute
              ? {
                  backgroundColor: "#cfe8fb",
                  backgroundImage: `url(${bundledPublicUrl("play/swipe/page-bg.jpg")})`,
                }
              : undefined
        }
      >
        <Outlet />
      </Layout.Content>

      <Layout.Footer
        className="lexigo-app-footer"
        style={{
          paddingBlock: 8,
          paddingInline: 16,
          borderTop: isPlayRoute ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid #E6E9EF",
          background: isPlayRoute ? "#08090a" : "#ffffff",
          textAlign: "center",
        }}
      >
        <Typography.Text
          style={{
            fontSize: 11,
            color: isPlayRoute ? "rgba(255, 255, 255, 0.65)" : "#676879",
          }}
        >
          {SKOLIA_NAME} {version ? `v${version}` : ""}
          • © {SKOLIA_SITE_DOMAIN} by Y. Tegin. All rights reserved. {year}
          <DevScreensFooterLink />
        </Typography.Text>
      </Layout.Footer>
    </Layout>
  );
}
