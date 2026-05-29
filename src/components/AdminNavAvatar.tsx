import { Link, useLocation } from "react-router-dom";
import { Avatar, Dropdown } from "antd";
import type { MenuProps } from "antd";
import { AppstoreOutlined, SettingOutlined, UserOutlined } from "@ant-design/icons";
import {
  ADMIN_HOME_PATH,
  USER_HOME_PATH,
  isAdminAreaAvailable,
  isAdminPath,
} from "../routes/appPaths";

export type AdminNavAvatarVariant = "play" | "user" | "admin";

type AdminNavAvatarProps = {
  variant: AdminNavAvatarVariant;
};

export function AdminNavAvatar({ variant }: AdminNavAvatarProps) {
  const location = useLocation();

  if (!isAdminAreaAvailable()) return null;

  const onAdmin = isAdminPath(location.pathname);

  const items: MenuProps["items"] = [
    {
      key: "user",
      label: (
        <Link to={USER_HOME_PATH} className="lexigo-admin-nav-menu-link">
          Espace utilisateur
        </Link>
      ),
      icon: <AppstoreOutlined />,
    },
    {
      key: "admin",
      label: (
        <Link to={ADMIN_HOME_PATH} className="lexigo-admin-nav-menu-link">
          Administration
        </Link>
      ),
      icon: <SettingOutlined />,
    },
  ];

  return (
    <Dropdown
      menu={{ items, selectable: true, selectedKeys: [onAdmin ? "admin" : "user"] }}
      trigger={["click"]}
      placement="bottomRight"
    >
      <button
        type="button"
        className={`lexigo-admin-nav-avatar lexigo-admin-nav-avatar--${variant}`}
        aria-label="Navigation utilisateur / admin"
        aria-haspopup="menu"
      >
        <Avatar size={36} icon={<UserOutlined />} />
      </button>
    </Dropdown>
  );
}
