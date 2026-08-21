import Icon from "@ant-design/icons";
import type { GetProps } from "antd";

type IconProps = GetProps<typeof Icon>;

/** Haltère (pas d’équivalent Ant Design). */
function BarbellSvg() {
  return (
    <svg viewBox="0 0 1024 1024" width="1em" height="1em" fill="currentColor" aria-hidden>
      <rect x="112" y="352" width="56" height="320" rx="10" />
      <rect x="184" y="400" width="44" height="224" rx="8" />
      <rect x="228" y="488" width="568" height="48" rx="10" />
      <rect x="796" y="400" width="44" height="224" rx="8" />
      <rect x="856" y="352" width="56" height="320" rx="10" />
    </svg>
  );
}

export function BarbellOutlined(props: IconProps) {
  return <Icon component={BarbellSvg} {...props} />;
}
