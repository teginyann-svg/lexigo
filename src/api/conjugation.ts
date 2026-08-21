export type ConjugationPersonRow = {
  pronoun: string;
  pronounIndex: number;
  form: string;
};

export type ConjugationTable = {
  mode: string;
  tense: string;
  modeLabel: string;
  tenseLabel: string;
  rows: ConjugationPersonRow[];
};

export type VerbConjugationPayload = {
  infinitive: string;
  auxiliary: string | null;
  template: string | null;
  group: 1 | 2 | 3;
  groupLabel: string;
  tables: ConjugationTable[];
};

export type ConjugationSearchHit = {
  infinitive: string;
  match: "infinitive" | "form";
  matchedForm?: string;
};

async function readJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = res.statusText;
    try {
      const body = (await res.json()) as { message?: string };
      if (body?.message) message = body.message;
    } catch {
      /* ignore */
    }
    throw new Error(message || `HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

export async function searchConjugationApi(
  query: string,
  limit = 30,
): Promise<ConjugationSearchHit[]> {
  const params = new URLSearchParams();
  params.set("q", query);
  params.set("limit", String(limit));
  const res = await fetch(`/api/conjugation/search?${params}`);
  const data = await readJson<{ hits: ConjugationSearchHit[] }>(res);
  return data.hits ?? [];
}

export async function fetchVerbConjugation(infinitive: string): Promise<VerbConjugationPayload> {
  const res = await fetch(`/api/conjugation/verbs/${encodeURIComponent(infinitive)}`);
  return readJson<VerbConjugationPayload>(res);
}

export type PracticeAspectFilter = "simple" | "compound" | "both";

export type PracticeModeId = "indicative" | "conditional" | "subjunctive" | "imperative";

export type PracticeFormat = "form" | "cloze";

export type PracticeQuestion = {
  id: string;
  infinitive: string;
  mode: PracticeModeId | string;
  tense: string;
  modeLabel: string;
  tenseLabel: string;
  pronoun: string;
  expected: string;
  sentenceBefore?: string;
  sentenceAfter?: string;
};

export async function generatePracticeApi(input: {
  infinitives: string[];
  modes: PracticeModeId[];
  aspect: PracticeAspectFilter;
  count: number;
  format?: PracticeFormat;
}): Promise<PracticeQuestion[]> {
  const res = await fetch("/api/conjugation/practice/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, format: input.format ?? "form" }),
  });
  const data = await readJson<{ questions: PracticeQuestion[] }>(res);
  return data.questions ?? [];
}
