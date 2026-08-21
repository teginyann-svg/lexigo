import {
  courseSelectionToSearchParams,
  GEOMETRIE_CHAPTER_VIEW,
  GEOMETRIE_COURS_VIEW,
  GEOMETRIE_HUB_VIEW,
  type UserCourseSelection,
} from "../../userCourseNav";
import { FIGURES_PLANES_CHAPTER_ID } from "../../math/geometry/geometryCourse";

export function geometrieHubSearchParams(selection: UserCourseSelection): URLSearchParams {
  return courseSelectionToSearchParams(selection, { view: GEOMETRIE_HUB_VIEW });
}

export function geometrieFiguresSearchParams(
  selection: UserCourseSelection,
): URLSearchParams {
  const params = courseSelectionToSearchParams(selection, {
    view: GEOMETRIE_CHAPTER_VIEW,
  });
  params.set("chapitre", FIGURES_PLANES_CHAPTER_ID);
  return params;
}

export function geometrieCoursSearchParams(
  selection: UserCourseSelection,
  opts: { chapitre?: string; lecon: string },
): URLSearchParams {
  const params = courseSelectionToSearchParams(selection, {
    view: GEOMETRIE_COURS_VIEW,
  });
  params.set("chapitre", opts.chapitre ?? FIGURES_PLANES_CHAPTER_ID);
  params.set("lecon", opts.lecon);
  return params;
}
