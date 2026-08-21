export type VocabEntry = {
  id: string;
  source: string;
  forms?: string;
  translation: string;
  enabled?: boolean;
  /** Filière(s) explicites — « VG », « VP » ou « VG,VP ». Vide = hérite de la liste. */
  tracks?: string;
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
   * Année(s) Harmos — une valeur ("9") ou plusieurs séparées par virgule ("6,8,9", "Gymnase").
   */
  annee: string;
  /**
   * Niveau (filière) — valeurs au format "VG 1", "VG 2", "VP".
   * Stocké comme string libre pour permettre d'autres valeurs si nécessaire.
   */
  niveau: string;
  /** Filière(s) par défaut pour les entrées — « VG », « VP » ou « VG,VP ». Vide = les deux. */
  tracks?: string;
  published: boolean;
  correctionRules: CorrectionRules;
  entries: VocabEntry[];
  createdAt: number;
  updatedAt: number;
};

export type PlayVocabList = Pick<
  VocabList,
  "id" | "title" | "subject" | "tracks" | "correctionRules" | "entries"
>;

