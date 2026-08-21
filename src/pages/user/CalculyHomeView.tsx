import { useNavigate } from "react-router-dom";
import {
  FABRIQUE_GAME,
  getGameCategoryLabel,
  MULTIPLICATION_TOPIC,
} from "../../gameCatalog";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { fabriqueCatalogSearchParams } from "./multiplicationNav";
import { CalculyHomeHero } from "./CalculyHomeHero";

function calculyHomeBadge(matiereKey: string, matiereLabel: string): string {
  const subject = matiereKey === "mathematiques" ? "Math" : matiereLabel;
  return [subject, MULTIPLICATION_TOPIC.label, getGameCategoryLabel(FABRIQUE_GAME.category)].join(
    " • ",
  );
}

export function CalculyHomeView() {
  const selection = useUserCourseSelection();
  const navigate = useNavigate();

  if (!selection) return null;

  function handleStart() {
    if (!selection) return;
    const params = fabriqueCatalogSearchParams(selection);
    navigate({ pathname: "/", search: `?${params.toString()}` });
  }

  return (
    <div className="lexigo-calculy-page lexigo-calculy-page--landing">
      <CalculyHomeHero
        badge={calculyHomeBadge(selection.matiere.key, selection.matiere.label)}
        onStart={handleStart}
      />
    </div>
  );
}
