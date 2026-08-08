/**
 * Classic French excerpts for Dictées (orthographe).
 * 20 texts per année; vocabulary calibrated by age band.
 * Length: see `dictationYearBands.ts`.
 */

import {
  CLASSIC_DIFFICULTY_ORDER,
  type ClassicGloss,
  type ClassicTextDifficulty,
  glossaryPresentInText,
  starGlossaryTerms,
} from "../frenchClassic/difficulty";
import {
  countDictationWords,
  dictationProfileForClasse,
  normalizeClasseKey,
  sliceDictationForClasse,
} from "./dictationYearBands";
import type { ClassicDictationRawText } from "./classicDictationTypes";
import { RAW_FACILE } from "./corpus/rawFacile";
import { RAW_MOYEN } from "./corpus/rawMoyen";
import { RAW_DIFFICILE_9 } from "./corpus/rawDifficile9";
import { RAW_DIFFICILE_1011 } from "./corpus/rawDifficile1011";

export type DictationParagraph = {
  id: string;
  text: string;
};

export type DictationText = {
  id: string;
  title: string;
  author: string;
  work: string;
  difficulty: ClassicTextDifficulty;
  /** App class keys that may see this text. */
  classeKeys: readonly string[];
  glossary: ClassicGloss[];
  /** Prose paragraphs (glossary terms already starred). */
  paragraphs: DictationParagraph[];
};

export type { ClassicDictationRawText };

function enrich(raw: ClassicDictationRawText): DictationText {
  const terms = raw.glossary.map((g) => g.term);
  return {
    id: raw.id,
    title: raw.title,
    author: raw.author,
    work: raw.work,
    difficulty: raw.difficulty,
    classeKeys: raw.classeKeys,
    glossary: raw.glossary,
    paragraphs: raw.paragraphs.map((text, i) => ({
      id: `${raw.id}-p${i + 1}`,
      text: starGlossaryTerms(text, terms),
    })),
  };
}

const RAW: ClassicDictationRawText[] = [
  ...RAW_FACILE,
  ...RAW_MOYEN,
  ...RAW_DIFFICILE_9,
  ...RAW_DIFFICILE_1011,
];

export const CLASSIC_DICTATION_TEXTS: DictationText[] = RAW.map(enrich).sort(
  (a, b) =>
    CLASSIC_DIFFICULTY_ORDER.indexOf(a.difficulty) -
      CLASSIC_DIFFICULTY_ORDER.indexOf(b.difficulty) ||
    a.title.localeCompare(b.title, "fr"),
);

export function listClassicDictationTexts(): Array<{
  id: string;
  title: string;
  author: string;
  work: string;
  paragraphCount: number;
  wordCount: number;
  difficulty: ClassicTextDifficulty;
  classeKeys: readonly string[];
}> {
  return CLASSIC_DICTATION_TEXTS.map((t) => ({
    id: t.id,
    title: t.title,
    author: t.author,
    work: t.work,
    paragraphCount: t.paragraphs.length,
    wordCount: countDictationWords(t.paragraphs.map((p) => p.text).join(" ")),
    difficulty: t.difficulty,
    classeKeys: t.classeKeys,
  }));
}

/** Texts available for a school year (20 per année). */
export function listClassicDictationTextsForClasse(classeKey: string | undefined) {
  const key = normalizeClasseKey(classeKey);
  const profile = dictationProfileForClasse(key);
  return listClassicDictationTexts().filter((t) => {
    if (t.classeKeys?.length) return t.classeKeys.includes(key);
    return t.difficulty === profile.difficulty;
  });
}

export function getClassicDictationText(id: string): DictationText | undefined {
  return CLASSIC_DICTATION_TEXTS.find((t) => t.id === id);
}

/** Plain expected text (without glossary stars) for grading. */
export function plainDictationExpected(paragraphs: DictationParagraph[]): string {
  return paragraphs.map((p) => p.text.replace(/\*/g, "")).join("\n\n");
}

export function glossaryForDictationParagraphs(
  text: DictationText,
  paragraphs: DictationParagraph[],
): ClassicGloss[] {
  return glossaryPresentInText(
    text.glossary,
    paragraphs.map((p) => p.text).join(" "),
  );
}

export function dictationTextWordCount(text: DictationText): number {
  return countDictationWords(text.paragraphs.map((p) => p.text).join(" "));
}

/** Word count after fitting to the classe max (sentence-precise). */
export function dictationTextWordCountForClasse(
  text: DictationText,
  classeKey: string | undefined,
): number {
  const sliced = sliceDictationForClasse(text.paragraphs, classeKey);
  return countDictationWords(sliced.map((p) => p.text).join(" "));
}
