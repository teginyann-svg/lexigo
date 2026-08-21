import type { PracticeQuestion } from "../api/conjugation";
import type { PracticeScoreTone } from "./practiceScoreFeedback";

export type PracticeRevisionAdvice = {
  /** Intro line under the evaluation body. */
  lead: string;
  /** Mode + tense buckets, most mistakes first. */
  tenses: { label: string; count: number }[];
  /** Infinitives with the most mistakes. */
  verbs: { infinitive: string; count: number }[];
  /** Concrete missed forms to re-check. */
  examples: { form: string; context: string }[];
};

function countBy<T>(items: T[], keyOf: (item: T) => string): { key: string; count: number }[] {
  const map = new Map<string, number>();
  for (const item of items) {
    const key = keyOf(item);
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key, "fr"));
}

function tenseKey(q: PracticeQuestion): string {
  return `${q.modeLabel} · ${q.tenseLabel}`;
}

function leadForTone(tone: PracticeScoreTone, hasMisses: boolean): string {
  if (!hasMisses) {
    return "Rien à rattraper sur cette série. Pour aller plus loin, ajoute d’autres verbes ou un nouveau mode.";
  }
  switch (tone) {
    case "strong":
      return "Pour viser le sans-faute, révise surtout ceci :";
    case "solid":
      return "Voici ce qui te fera le plus progresser :";
    case "growing":
      return "Commence par revoir ça, calmement :";
    case "start":
      return "Pas de stress — commence par ces points précis :";
    default:
      return "Pour t’améliorer, concentre-toi sur :";
  }
}

/**
 * Concrete revision targets from missed practice cards (ages ~10–16).
 */
export function buildPracticeRevisionAdvice(
  missed: PracticeQuestion[],
  tone: PracticeScoreTone,
): PracticeRevisionAdvice {
  if (missed.length === 0) {
    return { lead: leadForTone(tone, false), tenses: [], verbs: [], examples: [] };
  }

  const tenseRows = countBy(missed, tenseKey).slice(0, 3);
  const verbRows = countBy(missed, (q) => q.infinitive).slice(0, 4);

  const seen = new Set<string>();
  const examples: PracticeRevisionAdvice["examples"] = [];
  for (const q of missed) {
    const id = `${q.infinitive}|${q.mode}|${q.tense}|${q.pronoun}|${q.expected}`;
    if (seen.has(id)) continue;
    seen.add(id);
    examples.push({
      form: q.expected,
      context: `${q.infinitive} — ${q.modeLabel}, ${q.tenseLabel} (${q.pronoun})`,
    });
    if (examples.length >= 4) break;
  }

  return {
    lead: leadForTone(tone, true),
    tenses: tenseRows.map(({ key, count }) => ({ label: key, count })),
    verbs: verbRows.map(({ key, count }) => ({ infinitive: key, count })),
    examples,
  };
}
