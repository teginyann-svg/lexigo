import type { VocabList } from "../../api/types";
import { filterPlayablePublishedLists } from "../../api/playableList";
import type { UserCourseSelection } from "../../userCourseNav";

function normalizeAnnee(value: string | undefined): string {
  return String(value ?? "")
    .trim()
    .replace(/ème$/i, "");
}

/** Listes publiées correspondant à la sélection Cours (matière + année si renseignée sur la liste). */
export function filterCatalogLists(lists: VocabList[], selection: UserCourseSelection): VocabList[] {
  const playable = filterPlayablePublishedLists(lists);
  const subject = selection.matiere.subject.trim();
  const anneeKey = normalizeAnnee(selection.classe.key);

  return playable.filter((list) => {
    if ((list.subject ?? "").trim() !== subject) return false;
    const listAnnee = normalizeAnnee(list.annee);
    if (listAnnee && anneeKey && listAnnee !== anneeKey) return false;
    return true;
  });
}
