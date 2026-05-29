/** Id virtuel pour le test récapitulatif (échantillon 5×8 mots, cf. recapTest.ts). */
export const RECAP_TEST_LIST_ID = "lexigo-recap-test";

export const RECAP_TEST_CHAPTER_INDEX = 9;

/** Chapitres sources du test récapitulatif (9.1 … 9.8). */
export const RECAP_SOURCE_CHAPTER_INDICES = [1, 2, 3, 4, 5, 6, 7, 8] as const;

/** Chapitres affichés (maquette Figma) — reliés aux listes « 9.N. … » publiées (cf. resolveChapterList). */
export type VocabCatalogChapter = {
  index: number;
  title: string;
  coverFile: string;
};

export const GERMAN_VOCAB_CHAPTERS: readonly VocabCatalogChapter[] = [
  { index: 1, title: "Die neue Schule", coverFile: "cover-0.jpg" },
  { index: 2, title: "Meine Stadt", coverFile: "cover-1.jpg" },
  { index: 3, title: "Meine Familie", coverFile: "cover-2.jpg" },
  { index: 4, title: "Alles Gute !", coverFile: "cover-3.jpg" },
  { index: 5, title: "Wir fahren weg", coverFile: "cover-4.jpg" },
  { index: 6, title: "Klassenfahrt nach Basel", coverFile: "cover-5.jpg" },
  { index: 7, title: "Freunde haben", coverFile: "cover-6.jpg" },
  { index: 8, title: "Bei uns zu Hause", coverFile: "cover-7.jpg" },
  { index: 9, title: "TEST récapitulatif", coverFile: "cover-8.jpg" },
];

export const VOCAB_CATALOG_COVER_COUNT = 9;
