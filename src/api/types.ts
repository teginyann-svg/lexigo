export type VocabEntry = {
  id: string;
  source: string;
  forms?: string;
  translation: string;
  enabled?: boolean;
};

export type CorrectionRules = {
  trim: boolean;
  /** `true` = la casse compte (strict) ; `false` = majuscules/minuscules ignorées (cf. UI « Ignorer majuscules / minuscules »). */
  caseSensitive: boolean;
  ignoreAccents: boolean;
  /** Lettres et chiffres uniquement pour la comparaison (ponctuation et symboles retirés). */
  ignorePunctuation: boolean;
  fuzzyMode?: "exact" | "lev10" | "lev40" | "jaroWinkler";
};

export type VocabList = {
  id: string;
  title: string;
  description: string;
  subject: string;
  classe: string;
  /**
   * Année (niveau scolaire) — valeurs au format "6", "7", "8", "9", "10", "11".
   * Stocké comme string pour rester cohérent avec `classe` / `subject` côté form.
   */
  annee: string;
  /**
   * Niveau (filière) — valeurs au format "VG 1", "VG 2", "VP".
   * Stocké comme string libre pour permettre d'autres valeurs si nécessaire.
   */
  niveau: string;
  published: boolean;
  correctionRules: CorrectionRules;
  entries: VocabEntry[];
  createdAt: number;
  updatedAt: number;
};

export type PlayVocabList = Pick<VocabList, "id" | "title" | "subject" | "correctionRules" | "entries">;

