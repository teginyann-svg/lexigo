import { useSearchParams } from "react-router-dom";
import { Typography } from "antd";
import { useUserCourseSelection } from "../userCourseSelectionContext";
import { isFuseeView, isVocabulaireView } from "../userCourseNav";
import { VocabCatalogView } from "./user/VocabCatalogView";
import { MathCatalogView } from "./user/MathCatalogView";

/**
 * Accueil **utilisateur** (build jeu seul).
 * Vide par défaut ; catalogue après Cours → matière → activité.
 */
export function GameHomePage() {
  const [searchParams] = useSearchParams();
  const selection = useUserCourseSelection();
  const showVocab = Boolean(selection) && isVocabulaireView(searchParams);
  const showFusee = Boolean(selection) && isFuseeView(searchParams);

  if (showVocab) {
    return <VocabCatalogView />;
  }

  if (showFusee) {
    return <MathCatalogView />;
  }

  if (selection) {
    return (
      <div className="lexigo-user-home-hint">
        <Typography.Text type="secondary">
          Ouvrez <strong>Cours</strong>, choisissez votre classe et une activité (Vocabulaire ou
          Fusée Multiplication).
        </Typography.Text>
      </div>
    );
  }

  return <div className="lexigo-user-home-blank" aria-hidden />;
}
