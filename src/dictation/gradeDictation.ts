import type { CorrectionRules } from "../api/types";
import {
  gradeAnswer,
  mergePlayCorrectionRules,
} from "../play/answerGrading";
import {
  classifyDictationError,
  type DictationErrorKind,
} from "./classifyDictationError";

export type { DictationErrorKind };

export type DictationWordDiff = {
  index: number;
  student: string | null;
  expected: string | null;
  ok: boolean;
  kind?: DictationErrorKind;
};

export type DictationGradeResult = {
  /** Word-level accuracy 0–100. */
  percent: number;
  correctWords: number;
  totalWords: number;
  /** Expected word tokens (raw split). */
  expectedTokens: string[];
  /** Student word tokens (raw split). */
  studentTokens: string[];
  /** Aligned word-by-word diffs (includes extras / omissions). */
  diffs: DictationWordDiff[];
};

function splitWords(raw: string): string[] {
  return String(raw ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Grade a dictation word-by-word with the same CorrectionRules as list play / ListEdit.
 */
export function gradeDictation(
  studentRaw: string,
  expectedRaw: string,
  rules: CorrectionRules,
): DictationGradeResult {
  const r = mergePlayCorrectionRules(rules);
  const expectedTokens = splitWords(expectedRaw);
  const studentTokens = splitWords(studentRaw);
  const totalWords = Math.max(expectedTokens.length, 1);
  const maxLen = Math.max(expectedTokens.length, studentTokens.length);

  const diffs: DictationWordDiff[] = [];
  let correctWords = 0;

  for (let i = 0; i < maxLen; i += 1) {
    const student = studentTokens[i] ?? null;
    const expected = expectedTokens[i] ?? null;

    if (student != null && expected != null) {
      const ok = gradeAnswer(student, expected, [], r).ok;
      if (ok) {
        correctWords += 1;
        diffs.push({ index: i, student, expected, ok: true });
      } else {
        diffs.push({
          index: i,
          student,
          expected,
          ok: false,
          kind: classifyDictationError(student, expected),
        });
      }
      continue;
    }

    diffs.push({
      index: i,
      student,
      expected,
      ok: false,
      kind: classifyDictationError(student, expected),
    });
  }

  const percent = Math.round((100 * correctWords) / totalWords);
  return { percent, correctWords, totalWords, expectedTokens, studentTokens, diffs };
}
