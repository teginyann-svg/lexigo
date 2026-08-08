import type { ReactNode } from "react";

function foldLetter(ch: string): string {
  return ch
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function commonPrefixLen(a: string, b: string): number {
  const n = Math.min(a.length, b.length);
  let i = 0;
  while (i < n && foldLetter(a[i]!) === foldLetter(b[i]!)) i += 1;
  return i;
}

function infinitiveStem(infinitive: string): string {
  const inf = infinitive.trim();
  return inf.replace(/(?:er|ir|re|oir)$/iu, "") || inf.slice(0, Math.max(1, inf.length - 2));
}

function splitToken(infinitive: string, token: string): { base: string; hard: string } {
  if (!token) return { base: "", hard: "" };
  const stem = infinitiveStem(infinitive);
  let len = commonPrefixLen(token, stem);

  // Prefer keeping a non-empty hard ending (Bescherelle-style).
  if (len === token.length && token.length > 1) len = Math.max(1, token.length - 1);
  if (len === 0) {
    // Irregular form vs infinitive stem → whole token is "difficult".
    return { base: "", hard: token };
  }
  return { base: token.slice(0, len), hard: token.slice(len) };
}

/**
 * Split a conjugated form so the difficult part (ending / irregular body) can be red.
 * Compound forms: auxiliaire stays plain; last lexical token is split.
 */
export function splitHardConjugationForm(
  infinitive: string,
  form: string,
): { base: string; hard: string } {
  const trimmed = String(form ?? "").trim();
  if (!trimmed) return { base: "", hard: "" };

  const parts = trimmed.split(/(\s+)/);
  if (parts.length === 1) return splitToken(infinitive, trimmed);

  // Keep spaces; highlight only the last non-space token.
  let lastWordIdx = -1;
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    if (parts[i] && !/^\s+$/.test(parts[i]!)) {
      lastWordIdx = i;
      break;
    }
  }
  if (lastWordIdx < 0) return { base: trimmed, hard: "" };

  const split = splitToken(infinitive, parts[lastWordIdx]!);
  const head = parts.slice(0, lastWordIdx).join("");
  return { base: head + split.base, hard: split.hard };
}

export function ConjugationHardForm({
  infinitive,
  form,
}: {
  infinitive: string;
  form: string;
}): ReactNode {
  const { base, hard } = splitHardConjugationForm(infinitive, form);
  if (!hard) {
    return <strong className="lexigo-conjugation-form">{base || form}</strong>;
  }
  return (
    <strong className="lexigo-conjugation-form">
      {base}
      <span className="lexigo-conjugation-form-hard">{hard}</span>
    </strong>
  );
}
