import { useRef } from "react";
import { Link } from "react-router-dom";
import { Button, Flex, Popconfirm, Typography } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import { useEnterPrimaryAction, useFocusPlayPrimaryButton } from "../playShared";
import { SWIPE_BRAIN_YES_IMG, SWIPE_LOGO_IMG } from "./swipeAssets";

type SwipeListFinishedProps = {
  totalWords: number;
  homePath: string;
  onRetest?: () => void;
};

export function SwipeListFinished({ totalWords, homePath, onRetest }: SwipeListFinishedProps) {
  const accueilRef = useRef<HTMLButtonElement>(null);
  useEnterPrimaryAction(true, () => accueilRef.current?.click());
  useFocusPlayPrimaryButton(true, accueilRef);

  return (
    <div className="lexigo-play-swipe-list-finished">
      <img
        src={SWIPE_LOGO_IMG}
        alt="Swipe"
        className="lexigo-play-swipe-logo lexigo-play-swipe-logo--summary"
      />
      <img
        src={SWIPE_BRAIN_YES_IMG}
        alt=""
        aria-hidden
        className="lexigo-play-swipe-list-finished-brain"
      />
      <div className="lexigo-play-swipe-list-finished-text">
        <Typography.Title
          level={2}
          style={{
            margin: 0,
            textAlign: "center",
            fontFamily:
              "\"Inter\", system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
            color: "#323338",
          }}
        >
          Vocabulaire terminé !
        </Typography.Title>
        <Typography.Text
          type="secondary"
          style={{ display: "block", textAlign: "center", marginTop: 8 }}
        >
          Bravo — tu as parcouru les {totalWords} mots de cette liste.
        </Typography.Text>
      </div>
      <Flex gap={12} wrap justify="center" align="center">
        <Link to={homePath}>
          <Button ref={accueilRef} type="primary" size="large">
            Accueil
          </Button>
        </Link>
        {onRetest ? (
          <Popconfirm
            title="Tout refaire ?"
            description="Cela réinitialisera ta progression et tes points dans cette liste."
            placement="top"
            okText="Refaire"
            cancelText="Annuler"
            okButtonProps={{ danger: true }}
            onConfirm={onRetest}
          >
            <Button size="large" danger type="dashed" icon={<ReloadOutlined />}>
              Tout refaire
            </Button>
          </Popconfirm>
        ) : null}
      </Flex>
    </div>
  );
}
