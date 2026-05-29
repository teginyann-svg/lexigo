/**
 * Paliers du **résumé** : taux = numérateur / dénominateur (ex. maîtrise cumulée / taille de la liste dans l’app ;
 * score / cartes jouées dans l’export HTML). Même table partout.
 * Partagés : Flashcards, Défi (`PlayGameSummary`).
 * Ordre des lignes : tranches disjointes (100, 0, 1–30, …).
 */
export const LEXIGO_SUMMARY_TIER_TABLE = [
  {
    lo: 100,
    hi: 100,
    praise: "Et c'est.. Un sans faute !!!",
    assetId: "lexigo-asset-summary-99",
    playFile: "play/wordchest-summary-chest-99pct.png",
  },
  {
    lo: 0,
    hi: 0,
    praise: "Pas génial. Réessaie !",
    assetId: "lexigo-asset-summary-0",
    playFile: "play/wordchest-summary-chest-0pct.png",
  },
  {
    lo: 1,
    hi: 30,
    praise: "Il reste du chemin — persévère !",
    assetId: "lexigo-asset-summary-30",
    playFile: "play/wordchest-summary-chest-30pct.png",
  },
  {
    lo: 31,
    hi: 50,
    praise: "Tu peux faire mieux !",
    assetId: "lexigo-asset-summary-50",
    playFile: "play/wordchest-summary-chest-50pct.png",
  },
  {
    lo: 51,
    hi: 70,
    praise: "Bravo ! Continue",
    assetId: "lexigo-asset-summary-70",
    playFile: "play/wordchest-summary-chest-70pct.png",
  },
  {
    lo: 71,
    hi: 99,
    praise: "Wow, là tu cartonnes !",
    assetId: "lexigo-asset-summary-99",
    playFile: "play/wordchest-summary-chest-99pct.png",
  },
] as const;

export type LexigoSummaryTierRow = (typeof LEXIGO_SUMMARY_TIER_TABLE)[number];

/** Taux arrondi `positiveCount / totalCount` (session, liste cumulée, etc.). */
export function summarySessionRatePercent(positiveCount: number, totalCount: number): number {
  if (totalCount <= 0) return 0;
  return Math.round((positiveCount / totalCount) * 100);
}

export function tierRowForSessionRate(rate: number): LexigoSummaryTierRow | null {
  for (const row of LEXIGO_SUMMARY_TIER_TABLE) {
    if (rate >= row.lo && rate <= row.hi) return row;
  }
  return null;
}

/** Texte synthèse (IM Fell côté app) ; `null` si total invalide. */
export function summaryPraiseTextFromSession(positiveCount: number, totalCount: number): string | null {
  if (totalCount <= 0) return null;
  return tierRowForSessionRate(summarySessionRatePercent(positiveCount, totalCount))?.praise ?? null;
}

/** Chemin sous la base du site (`play/…png`) pour `import.meta.env.BASE_URL` ; `null` si hors table (ne devrait pas arriver). */
export function summaryIllustrationPlayFileForSessionRate(ratePercent: number): string | null {
  return tierRowForSessionRate(ratePercent)?.playFile ?? null;
}
