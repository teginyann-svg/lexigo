import type { CSSProperties } from "react";
import { LockOutlined, MailOutlined } from "@ant-design/icons";

const parentAuthFieldIconStyle: CSSProperties = {
  color: "#676879",
  fontSize: 16,
  opacity: 0.72,
};

export const parentAuthEmailPrefix = <MailOutlined style={parentAuthFieldIconStyle} aria-hidden />;

export const parentAuthPasswordPrefix = <LockOutlined style={parentAuthFieldIconStyle} aria-hidden />;

export const parentAuthInputClassName = "lexigo-parent-auth-input";
