import {
  courseSelectionToSearchParams,
  GRAMMAIRE_COURS_VIEW,
  GRAMMAIRE_HUB_VIEW,
  type UserCourseSelection,
} from "../../userCourseNav";

export function grammaireHubSearchParams(selection: UserCourseSelection): URLSearchParams {
  return courseSelectionToSearchParams(selection, { view: GRAMMAIRE_HUB_VIEW });
}

export function grammaireCoursSearchParams(
  selection: UserCourseSelection,
  opts: { lecon: string; exercice?: boolean | string },
): URLSearchParams {
  const params = courseSelectionToSearchParams(selection, { view: GRAMMAIRE_COURS_VIEW });
  params.set("lecon", opts.lecon);
  if (opts.exercice === true) params.set("exercice", "1");
  else if (typeof opts.exercice === "string" && opts.exercice.trim()) {
    params.set("exercice", opts.exercice.trim());
  }
  return params;
}
