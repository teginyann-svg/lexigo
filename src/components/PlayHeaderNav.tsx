import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button, Dropdown, Menu, Tooltip } from "antd";
import type { MenuProps } from "antd";
import { HomeOutlined, MenuOutlined } from "@ant-design/icons";
import { getAdminPlayTrackChoice } from "../auth/adminPlayTrackStorage";
import { getChildPlayTrack, setChildPlayTrack } from "../auth/childTrackStorage";
import { getUserPlayTrack, setUserPlayTrack, type UserPlayTrackScope } from "../auth/userPlayTrackStorage";
import { useChildSession } from "../auth/ChildSessionContext";
import { VOCAB_GAMES, vocabGamesByCategory, type VocabPlayModeKey } from "../gameCatalog";
import { usePlayTrack } from "../hooks/usePlayTrack";
import { USER_HOME_PATH } from "../routes/appPaths";
import { useUserCourseSelection } from "../userCourseSelectionContext";
import type { PlayTrack } from "../tracks";
import { PlayHeaderTrackToggle } from "./PlayHeaderTrackToggle";

type Props = {
  playListId: string;
  playModeKey: VocabPlayModeKey | undefined;
};

function resolveStoredPlayTrack(
  fromHook: PlayTrack | null,
  childId: string | undefined,
  userScope: UserPlayTrackScope | null,
): PlayTrack | null {
  return (
    fromHook ??
    (childId ? getChildPlayTrack(childId) : null) ??
    (userScope ? getUserPlayTrack(userScope) : null)
  );
}

/** Menu horizontal des modes vocab (Swipe / WordChest) + filière VG1/VG2/VP en jeu. */
export function PlayHeaderNav({ playListId, playModeKey }: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const playTrack = usePlayTrack();
  const { session: childSession } = useChildSession();
  const courseSelection = useUserCourseSelection();

  const userScope: UserPlayTrackScope | null = courseSelection
    ? { classeKey: courseSelection.classe.key, subject: courseSelection.matiere.subject }
    : null;

  const resolvedTrack = resolveStoredPlayTrack(playTrack, childSession?.childId, userScope);
  const adminChoice = getAdminPlayTrackChoice();
  const showTrackToggle = resolvedTrack !== null && adminChoice !== null;

  const playNavFlatItems: MenuProps["items"] = VOCAB_GAMES.map((game) => ({
    key: game.key,
    label: game.label,
  }));

  const playNavGroupedItems: MenuProps["items"] = vocabGamesByCategory().map((section) => ({
    type: "group" as const,
    label: section.label,
    children: section.games.map((game) => ({
      key: game.key,
      label: game.label,
    })),
  }));

  const navigateToMode = (key: string) => {
    const game = VOCAB_GAMES.find((g) => g.key === key);
    if (!game) return;
    const params = new URLSearchParams(location.search);
    const track = resolveStoredPlayTrack(playTrack, childSession?.childId, userScope);
    if (track) params.set("track", track);
    else params.delete("track");
    const search = params.toString();
    navigate({
      pathname: `${game.pathPrefix}${encodeURIComponent(playListId)}`,
      search: search ? `?${search}` : "",
    });
  };

  const onPlayNavMenuClick: MenuProps["onClick"] = (info) => {
    navigateToMode(String(info.key));
  };

  const handleTrackChange = (track: PlayTrack) => {
    if (childSession?.childId) {
      setChildPlayTrack(childSession.childId, track);
    } else if (courseSelection) {
      setUserPlayTrack(
        { classeKey: courseSelection.classe.key, subject: courseSelection.matiere.subject },
        track,
      );
    }

    const params = new URLSearchParams(location.search);
    params.set("track", track);
    navigate({ pathname: location.pathname, search: `?${params.toString()}` }, { replace: true });
  };

  return (
    <div className="lexigo-play-header-nav">
      <Tooltip title="Accueil utilisateur">
        <Link to={USER_HOME_PATH} aria-label="Accueil utilisateur" className="lexigo-app-header-play-home">
          <HomeOutlined />
        </Link>
      </Tooltip>

      <Menu
        mode="horizontal"
        className="lexigo-app-header-nav-menu lexigo-app-header-nav-menu--play lexigo-app-header-nav-menu--play-desktop"
        disabledOverflow
        selectable
        selectedKeys={playModeKey ? [playModeKey] : []}
        items={playNavFlatItems}
        onClick={onPlayNavMenuClick}
      />

      <Dropdown
        className="lexigo-app-header-play-menu-mobile"
        menu={{
          items: playNavGroupedItems,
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

      {showTrackToggle && resolvedTrack ? (
        <PlayHeaderTrackToggle value={resolvedTrack} onChange={handleTrackChange} />
      ) : null}
    </div>
  );
}
