import {
  courseSelectionToSearchParams,
  CONJUGAISON_HUB_VIEW,
  VERBOX_ENTRAINEMENT_VIEW,
  VERBOX_PHRASES_VIEW,
  VERBOX_VIEW,
  type UserCourseSelection,
} from "../../userCourseNav";

export function conjugationHubSearchParams(selection: UserCourseSelection): URLSearchParams {
  return courseSelectionToSearchParams(selection, { view: CONJUGAISON_HUB_VIEW });
}

export function verboxSearchParams(selection: UserCourseSelection): URLSearchParams {
  return courseSelectionToSearchParams(selection, { view: VERBOX_VIEW });
}

export function verboxEntrainementSearchParams(selection: UserCourseSelection): URLSearchParams {
  return courseSelectionToSearchParams(selection, { view: VERBOX_ENTRAINEMENT_VIEW });
}

export function verboxPhrasesSearchParams(selection: UserCourseSelection): URLSearchParams {
  return courseSelectionToSearchParams(selection, { view: VERBOX_PHRASES_VIEW });
}
