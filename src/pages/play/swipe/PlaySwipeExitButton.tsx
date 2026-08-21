import { Button } from "antd";
import { LogoutOutlined } from "@ant-design/icons";

type PlaySwipeExitButtonProps = {
  onClick: () => void;
  size?: "small" | "middle";
};

/** Sortie visible pendant une partie Swipe (sauvegarde gérée par le parent). */
export function PlaySwipeExitButton({ onClick, size = "middle" }: PlaySwipeExitButtonProps) {
  return (
    <Button
      size={size}
      icon={<LogoutOutlined />}
      className="lexigo-play-swipe-exit-btn"
      onClick={onClick}
    >
      Quitter
    </Button>
  );
}
