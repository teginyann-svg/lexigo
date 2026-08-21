export type PlayListSummary = {
  id: string;
  title: string;
  description: string;
  subject: string;
  annee: string;
  niveau: string;
  entryCount: number;
};

export type ChildAvailableListsResponse = {
  childId: string;
  displayName: string;
  harmosYear: number;
  languages: string[];
  lists: PlayListSummary[];
};
