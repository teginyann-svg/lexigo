import type { ReactNode } from "react";

/** Mot / groupe cité dans la consigne : « … ». */
export function extractQuotedQuizTarget(prompt: string): string | null {
  const m = prompt.match(/«\s*([^»]+?)\s*»/);
  const raw = m?.[1]?.trim();
  return raw || null;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function emphasizeSpan(excerpt: string, target: string): ReactNode {
  const variants = [target];
  const trimmed = target.trim();
  if (/\s+que$/i.test(trimmed)) {
    variants.push(trimmed.replace(/\s+que$/i, " qu'"));
    variants.push(trimmed.replace(/\s+que$/i, " qu’"));
  }

  let best: { index: number; length: number } | null = null;
  for (const v of variants) {
    const re = new RegExp(escapeRegExp(v), "i");
    const m = excerpt.match(re);
    if (m && m.index != null) {
      if (!best || m.index < best.index) {
        best = { index: m.index, length: m[0].length };
      }
    }
  }
  if (!best) return excerpt;

  return (
    <>
      {excerpt.slice(0, best.index)}
      <strong className="lexigo-quiz-excerpt-target">
        {excerpt.slice(best.index, best.index + best.length)}
      </strong>
      {excerpt.slice(best.index + best.length)}
    </>
  );
}

/**
 * Met en gras dans l’extrait :
 * 1. `highlightInExcerpt` si fourni (ex. lien de propositions),
 * 2. sinon le mot/groupe cité entre « » dans la consigne.
 */
export function emphasizeQuotedTargetInExcerpt(
  excerpt: string,
  prompt: string,
  highlightInExcerpt?: string | null,
): ReactNode {
  const target =
    highlightInExcerpt?.trim() || extractQuotedQuizTarget(prompt);
  if (!target) return excerpt;
  return emphasizeSpan(excerpt, target);
}
