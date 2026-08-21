import {
  courseSelectionToSearchParams,
  TEXTES_COURS_VIEW,
  TEXTES_HUB_VIEW,
  type UserCourseSelection,
} from "../../userCourseNav";

export function textesHubSearchParams(selection: UserCourseSelection): URLSearchParams {
  return courseSelectionToSearchParams(selection, { view: TEXTES_HUB_VIEW });
}

export function textesCoursSearchParams(
  selection: UserCourseSelection,
  opts: { lecon: string; exercice?: boolean },
): URLSearchParams {
  const params = courseSelectionToSearchParams(selection, { view: TEXTES_COURS_VIEW });
  params.set("lecon", opts.lecon);
  if (opts.exercice) params.set("exercice", "1");
  return params;
}
