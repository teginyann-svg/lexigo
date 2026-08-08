import { useMemo, useState } from "react";
import { Link, Outlet, useNavigate, useSearchParams } from "react-router-dom";
import { Button, Dropdown, Layout } from "antd";
import type { MenuProps } from "antd";
import { DownOutlined, HomeOutlined, PlayCircleOutlined } from "@ant-design/icons";
import { UserCourseSelectionProvider } from "./userCourseSelectionContext";
import { AdminNavAvatar } from "./components/AdminNavAvatar";
import {
  buildCoursMenuItems,
  courseSelectionFromSearchParams,
  courseSelectionToSearchParams,
  formatCourseSelectionLabel,
  parseCoursMenuKey,
  viewForMenuKey,
} from "./userCourseNav";
import { SkoliaLogoLink } from "./components/SkoliaLogoLink";
import { DevScreensFooterLink } from "./dev/DevScreensFooterLink";
import { SKOLIA_SITE_DOMAIN } from "./brand";
import { CHILD_SELECT_PATH } from "./routes/appPaths";

const coursMenuItems = buildCoursMenuItems();

export function UserAppShell() {
  const year = new Date().getFullYear();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [menuOpen, setMenuOpen] = useState(false);

  const selection = useMemo(
    () => courseSelectionFromSearchParams(searchParams),
    [searchParams],
  );

  const coursLabel = selection ? formatCourseSelectionLabel(selection) : "Cours";

  const onCoursMenuClick: MenuProps["onClick"] = ({ key }) => {
    const picked = parseCoursMenuKey(key);
    if (!picked) return;
    setMenuOpen(false);
    const view = viewForMenuKey(key);
    const next = courseSelectionToSearchParams(picked, view ? { view } : undefined);
    navigate({ pathname: "/", search: `?${next.toString()}` });
  };

  const clearSelection = () => {
    navigate("/");
  };

  return (
    <Layout className="lexigo-user-shell">
      <Layout.Header className="lexigo-user-shell-header">
        <div className="lexigo-user-shell-header-inner">
          <div className="lexigo-user-shell-header-start">
            <SkoliaLogoLink onClick={clearSelection} />
            <Link to="/" className="lexigo-user-shell-home" aria-label="Accueil" onClick={clearSelection}>
              <HomeOutlined />
            </Link>
            <Dropdown
              open={menuOpen}
              onOpenChange={setMenuOpen}
              menu={{
                items: coursMenuItems,
                onClick: onCoursMenuClick,
                triggerSubMenuAction: "click",
                className: "lexigo-user-cours-menu",
              }}
              trigger={["click"]}
              placement="bottomLeft"
            >
              <Button
                type="text"
                className="lexigo-user-shell-cours-trigger"
                icon={<DownOutlined className="lexigo-user-shell-cours-trigger-chevron" />}
                iconPosition="end"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                {coursLabel}
              </Button>
            </Dropdown>
          </div>
          <div className="lexigo-user-shell-header-end" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Link to={CHILD_SELECT_PATH}>
              <Button type="primary" icon={<PlayCircleOutlined />} size="middle">
                Je suis un(e) élève
              </Button>
            </Link>
            <AdminNavAvatar variant="user" />
          </div>
        </div>
      </Layout.Header>

      <Layout.Content className="lexigo-user-shell-main">
        <UserCourseSelectionProvider selection={selection}>
          <Outlet />
        </UserCourseSelectionProvider>
      </Layout.Content>

      <Layout.Footer className="lexigo-user-shell-footer">
        <span className="lexigo-user-shell-footer-text">
          © {year} {SKOLIA_SITE_DOMAIN}
          <DevScreensFooterLink />
        </span>
      </Layout.Footer>
    </Layout>
  );
}
