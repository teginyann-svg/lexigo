import {
  courseSelectionToSearchParams,
  DICTEE_VIEW,
  ORTHOGRAPHE_HUB_VIEW,
  type UserCourseSelection,
} from "../../userCourseNav";

export function orthographeHubSearchParams(selection: UserCourseSelection): URLSearchParams {
  return courseSelectionToSearchParams(selection, { view: ORTHOGRAPHE_HUB_VIEW });
}

export function dicteeSearchParams(selection: UserCourseSelection): URLSearchParams {
  return courseSelectionToSearchParams(selection, { view: DICTEE_VIEW });
}
