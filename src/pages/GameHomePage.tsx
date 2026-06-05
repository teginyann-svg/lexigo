import { useSearchParams } from "react-router-dom";
import { Typography } from "antd";
import { useUserCourseSelection } from "../userCourseSelectionContext";
import {
  isCalculyHomeView,
  isFabriqueView,
  isFuseeView,
  isMultiplicationView,
  isSpaceQuestHomeView,
  isVocabulaireView,
} from "../userCourseNav";
import { LEXIGO_NAME } from "../brand";
import { MULTIPLICATION_TOPIC, FABRIQUE_GAME, SPACE_QUEST_GAME } from "../gameCatalog";
import { VocabCatalogView } from "./user/VocabCatalogView";
import { MathCatalogView } from "./user/MathCatalogView";
import { MultiplicationHubView } from "./user/MultiplicationHubView";
import { CalculyHomeView } from "./user/CalculyHomeView";
import { FabriqueCatalogView } from "./user/FabriqueCatalogView";
import { SpaceQuestHomeView } from "./user/SpaceQuestHomeView";

/**
 * Accueil **utilisateur** (build jeu seul).
 * Vide par défaut ; catalogue après Cours → matière → activité.
 */
export function GameHomePage() {
  const [searchParams] = useSearchParams();
  const selection = useUserCourseSelection();
  const showVocab = Boolean(selection) && isVocabulaireView(searchParams);
  const showMultiplication = Boolean(selection) && isMultiplicationView(searchParams);
  const showCalculyHome = Boolean(selection) && isCalculyHomeView(searchParams);
  const showFabrique = Boolean(selection) && isFabriqueView(searchParams);
  const showSpaceQuestHome = Boolean(selection) && isSpaceQuestHomeView(searchParams);
  const showFusee = Boolean(selection) && isFuseeView(searchParams);

  if (showVocab) {
    return <VocabCatalogView />;
  }

  if (showCalculyHome) {
    return <CalculyHomeView />;
  }

  if (showFabrique) {
    return <FabriqueCatalogView />;
  }

  if (showSpaceQuestHome) {
    return <SpaceQuestHomeView />;
  }

  if (showFusee) {
    return <MathCatalogView />;
  }

  if (showMultiplication) {
    return <MultiplicationHubView />;
  }

  if (selection) {
    return (
      <div className="lexigo-user-home-hint">
        <Typography.Text type="secondary">
          Ouvrez <strong>Cours</strong>, choisissez votre classe et une activité ({LEXIGO_NAME},{" "}
          {MULTIPLICATION_TOPIC.label}, {FABRIQUE_GAME.label} ou {SPACE_QUEST_GAME.label}).
        </Typography.Text>
      </div>
    );
  }

  return <div className="lexigo-user-home-blank" aria-hidden />;
}
