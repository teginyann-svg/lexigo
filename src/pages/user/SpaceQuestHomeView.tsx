import { useNavigate } from "react-router-dom";
import {
  getGameCategoryLabel,
  MULTIPLICATION_TOPIC,
  SPACE_QUEST_GAME,
} from "../../gameCatalog";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { fuseeCatalogSearchParams } from "./multiplicationNav";
import { SpaceQuestHomeHero } from "./SpaceQuestHomeHero";

function spaceQuestHomeBadge(matiereKey: string, matiereLabel: string): string {
  const subject = matiereKey === "mathematiques" ? "Math" : matiereLabel;
  return [subject, MULTIPLICATION_TOPIC.label, getGameCategoryLabel(SPACE_QUEST_GAME.category)].join(
    " • ",
  );
}

export function SpaceQuestHomeView() {
  const selection = useUserCourseSelection();
  const navigate = useNavigate();

  if (!selection) return null;

  function handleStart() {
    if (!selection) return;
    const params = fuseeCatalogSearchParams(selection);
    navigate({ pathname: "/", search: `?${params.toString()}` });
  }

  return (
    <div className="lexigo-fusee-page lexigo-fusee-page--landing">
      <SpaceQuestHomeHero
        badge={spaceQuestHomeBadge(selection.matiere.key, selection.matiere.label)}
        onStart={handleStart}
      />
    </div>
  );
}
