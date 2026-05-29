import { useSearchParams } from "react-router-dom";
import { Typography } from "antd";
import { useUserCourseSelection } from "../userCourseSelectionContext";
import { isVocabulaireView } from "../userCourseNav";
import { VocabCatalogView } from "./user/VocabCatalogView";

/**
 * Accueil **utilisateur** (build jeu seul).
 * Vide par défaut ; catalogue Figma après Cours → … → Vocabulaire.
 */
export function GameHomePage() {
  const [searchParams] = useSearchParams();
  const selection = useUserCourseSelection();
  const showCatalog = Boolean(selection) && isVocabulaireView(searchParams);

  if (showCatalog) {
    return <VocabCatalogView />;
  }

  if (selection) {
    return (
      <div className="lexigo-user-home-hint">
        <Typography.Text type="secondary">
          Ouvrez <strong>Cours</strong>, choisissez votre classe, puis <strong>Vocabulaire</strong>.
        </Typography.Text>
      </div>
    );
  }

  return <div className="lexigo-user-home-blank" aria-hidden />;
}
