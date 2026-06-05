import {
  courseSelectionToSearchParams,
  CALCULY_HOME_VIEW,
  FABRIQUE_VIEW,
  FUSEE_VIEW,
  MULTIPLICATION_VIEW,
  SPACE_QUEST_HOME_VIEW,
  type UserCourseSelection,
} from "../../userCourseNav";

export function multiplicationHubSearchParams(selection: UserCourseSelection): URLSearchParams {
  return courseSelectionToSearchParams(selection, { view: MULTIPLICATION_VIEW });
}

export function calculyHomeSearchParams(selection: UserCourseSelection): URLSearchParams {
  return courseSelectionToSearchParams(selection, { view: CALCULY_HOME_VIEW });
}

export function fabriqueCatalogSearchParams(selection: UserCourseSelection): URLSearchParams {
  return courseSelectionToSearchParams(selection, { view: FABRIQUE_VIEW });
}

export function spaceQuestHomeSearchParams(selection: UserCourseSelection): URLSearchParams {
  return courseSelectionToSearchParams(selection, { view: SPACE_QUEST_HOME_VIEW });
}

export function fuseeCatalogSearchParams(selection: UserCourseSelection): URLSearchParams {
  return courseSelectionToSearchParams(selection, { view: FUSEE_VIEW });
}
