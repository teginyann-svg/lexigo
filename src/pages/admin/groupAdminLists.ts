import type { VocabList } from "../../api/types";

export type AdminListRubrique = "published" | "drafts";

export function filterAdminLists(lists: VocabList[], query: string): VocabList[] {
  const qRaw = query.trim();
  if (!qRaw) return lists;
  const normalize = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const q = normalize(qRaw);
  return lists.filter((l) => {
    const hay = normalize(
      `${l.title ?? ""} ${l.subject ?? ""} ${l.classe ?? ""} ${l.niveau ?? ""} ${l.annee ?? ""}`,
    );
    return hay.includes(q);
  });
}

export function splitAdminListsByRubrique(lists: VocabList[]): Record<AdminListRubrique, VocabList[]> {
  const published: VocabList[] = [];
  const drafts: VocabList[] = [];
  for (const list of lists) {
    if (list.published) published.push(list);
    else drafts.push(list);
  }
  return { published, drafts };
}
