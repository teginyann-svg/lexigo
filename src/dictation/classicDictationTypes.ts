import type { ClassicGloss, ClassicTextDifficulty } from "../frenchClassic/difficulty";

export type ClassicDictationRawText = {
  id: string;
  title: string;
  author: string;
  work: string;
  difficulty: ClassicTextDifficulty;
  /**
   * App class keys that may see this text (`6` … `11`).
   * If omitted, falls back to the difficulty band of the classe profile.
   */
  classeKeys: readonly string[];
  glossary: ClassicGloss[];
  paragraphs: string[];
};
