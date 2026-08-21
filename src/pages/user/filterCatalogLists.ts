import type { VocabList } from "../../api/types";
import { filterPlayablePublishedLists } from "../../api/playableList";
import { schoolYearListIncludes } from "../../schoolYears";
import type { UserCourseSelection } from "../../userCourseNav";

/** Listes publiées correspondant à la sélection Cours (matière + année si renseignée sur la liste). */
export function filterCatalogLists(lists: VocabList[], selection: UserCourseSelection): VocabList[] {
  const playable = filterPlayablePublishedLists(lists);
  const subject = selection.matiere.subject.trim();
  const anneeKey = selection.classe.key.trim();

  return playable.filter((list) => {
    if ((list.subject ?? "").trim() !== subject) return false;
    return schoolYearListIncludes(list.annee, anneeKey);
  });
}
