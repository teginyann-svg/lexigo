import { useMemo, useState } from "react";
import { Link, Outlet, useNavigate, useSearchParams } from "react-router-dom";
import { Button, Dropdown, Layout } from "antd";
import type { MenuProps } from "antd";
import { DownOutlined, HomeOutlined } from "@ant-design/icons";
import { UserCourseSelectionProvider } from "./userCourseSelectionContext";
import { AdminNavAvatar } from "./components/AdminNavAvatar";
import {
  buildCoursMenuItems,
  courseSelectionFromSearchParams,
  courseSelectionToSearchParams,
  formatCourseSelectionLabel,
  parseCoursMenuKey,
  VOCABULAIRE_VIEW,
} from "./userCourseNav";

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
    const isVocabulaire = key.startsWith("vocabulaire-");
    const next = courseSelectionToSearchParams(
      picked,
      isVocabulaire ? { view: VOCABULAIRE_VIEW } : undefined,
    );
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
            <div className="lexigo-user-shell-logo" aria-hidden>
              <span className="lexigo-user-shell-logo-placeholder" />
            </div>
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
          <AdminNavAvatar variant="user" />
        </div>
      </Layout.Header>

      <Layout.Content className="lexigo-user-shell-main">
        <UserCourseSelectionProvider selection={selection}>
          <Outlet />
        </UserCourseSelectionProvider>
      </Layout.Content>

      <Layout.Footer className="lexigo-user-shell-footer">
        <span className="lexigo-user-shell-footer-text">kod200.com · {year}</span>
      </Layout.Footer>
    </Layout>
  );
}
