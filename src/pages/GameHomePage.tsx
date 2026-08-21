import { useSearchParams } from "react-router-dom";
import { Typography } from "antd";
import { useUserCourseSelection } from "../userCourseSelectionContext";
import {
  isCalculyHomeView,
  isConjugaisonHubView,
  isVerboxView,
  isVerboxEntrainementView,
  isVerboxPhrasesView,
  isOrthographeHubView,
  isDicteeView,
  isFabriqueView,
  isFuseeView,
  isGeometrieChapterView,
  isGeometrieCoursView,
  isGeometrieHubView,
  isGrammaireCoursView,
  isGrammaireHubView,
  isMultiplicationView,
  isSpaceQuestHomeView,
  isTextesCoursView,
  isTextesHubView,
  isVocabulaireView,
} from "../userCourseNav";
import { LEXIGO_NAME } from "../brand";
import {
  CONJUGATION_TOPIC,
  ORTHOGRAPHE_TOPIC,
  GEOMETRY_TOPIC,
  MULTIPLICATION_TOPIC,
  FABRIQUE_GAME,
  SPACE_QUEST_GAME,
} from "../gameCatalog";
import { VocabCatalogView } from "./user/VocabCatalogView";
import { MathCatalogView } from "./user/MathCatalogView";
import { MultiplicationHubView } from "./user/MultiplicationHubView";
import { CalculyHomeView } from "./user/CalculyHomeView";
import { FabriqueCatalogView } from "./user/FabriqueCatalogView";
import { SpaceQuestHomeView } from "./user/SpaceQuestHomeView";
import { ConjugationHubView } from "./user/ConjugationHubView";
import { ConjugationReferenceView } from "./user/ConjugationReferenceView";
import { ConjugationPracticeView } from "./user/ConjugationPracticeView";
import { ConjugationClozeView } from "./user/ConjugationClozeView";
import { OrthographeHubView } from "./user/OrthographeHubView";
import { GrammaireHubView } from "./user/GrammaireHubView";
import { GrammaireLessonView } from "./user/GrammaireLessonView";
import { TextesHubView } from "./user/TextesHubView";
import { TextesLessonView } from "./user/TextesLessonView";
import { DictationView } from "./user/DictationView";
import { GeometryHubView } from "./user/GeometryHubView";
import { GeometryChapterView } from "./user/GeometryChapterView";
import { GeometryLessonView } from "./user/GeometryLessonView";

/**
 * Accueil **utilisateur** (build jeu seul).
 * Vide par défaut ; catalogue après Cours → matière → activité.
 */
export function GameHomePage() {
  const [searchParams] = useSearchParams();
  const selection = useUserCourseSelection();
  const showConjugaisonHub = Boolean(selection) && isConjugaisonHubView(searchParams);
  const showVocab = Boolean(selection) && isVocabulaireView(searchParams);
  const showVerbox = Boolean(selection) && isVerboxView(searchParams);
  const showVerboxEntrainement = Boolean(selection) && isVerboxEntrainementView(searchParams);
  const showVerboxPhrases = Boolean(selection) && isVerboxPhrasesView(searchParams);
  const showOrthographeHub = Boolean(selection) && isOrthographeHubView(searchParams);
  const showGrammaireHub = Boolean(selection) && isGrammaireHubView(searchParams);
  const showGrammaireCours = Boolean(selection) && isGrammaireCoursView(searchParams);
  const showTextesHub = Boolean(selection) && isTextesHubView(searchParams);
  const showTextesCours = Boolean(selection) && isTextesCoursView(searchParams);
  const showDictee = Boolean(selection) && isDicteeView(searchParams);
  const showGeometrieHub = Boolean(selection) && isGeometrieHubView(searchParams);
  const showGeometrieChapter = Boolean(selection) && isGeometrieChapterView(searchParams);
  const showGeometrieCours = Boolean(selection) && isGeometrieCoursView(searchParams);
  const showMultiplication = Boolean(selection) && isMultiplicationView(searchParams);
  const showCalculyHome = Boolean(selection) && isCalculyHomeView(searchParams);
  const showFabrique = Boolean(selection) && isFabriqueView(searchParams);
  const showSpaceQuestHome = Boolean(selection) && isSpaceQuestHomeView(searchParams);
  const showFusee = Boolean(selection) && isFuseeView(searchParams);

  if (showVocab) {
    return <VocabCatalogView />;
  }

  if (showConjugaisonHub) {
    return <ConjugationHubView />;
  }

  if (showVerbox) {
    return <ConjugationReferenceView />;
  }

  if (showVerboxEntrainement) {
    return <ConjugationPracticeView />;
  }

  if (showVerboxPhrases) {
    return <ConjugationClozeView />;
  }

  if (showOrthographeHub) {
    return <OrthographeHubView />;
  }

  if (showGrammaireHub) {
    return <GrammaireHubView />;
  }

  if (showGrammaireCours) {
    return <GrammaireLessonView />;
  }

  if (showTextesHub) {
    return <TextesHubView />;
  }

  if (showTextesCours) {
    return <TextesLessonView />;
  }

  if (showDictee) {
    return <DictationView />;
  }

  if (showGeometrieHub) {
    return <GeometryHubView />;
  }

  if (showGeometrieChapter) {
    return <GeometryChapterView />;
  }

  if (showGeometrieCours) {
    return <GeometryLessonView />;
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
          {CONJUGATION_TOPIC.label}, {ORTHOGRAPHE_TOPIC.label}, {MULTIPLICATION_TOPIC.label},{" "}
          {GEOMETRY_TOPIC.label}, {FABRIQUE_GAME.label} ou {SPACE_QUEST_GAME.label}).
        </Typography.Text>
      </div>
    );
  }

  return <div className="lexigo-user-home-blank" aria-hidden />;
}
