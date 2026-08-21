/**
 * Exercice Grammaire — analyser une phrase (sujet / verbe / CVD / complément d’agent).
 */

export type PhraseLabelId = "sujet" | "verbe" | "cvd" | "agent";

export type PhraseLabelDef = {
  id: PhraseLabelId;
  label: string;
};

export const PHRASE_LABELS: readonly PhraseLabelDef[] = [
  { id: "sujet", label: "Sujet" },
  { id: "verbe", label: "Verbe" },
  { id: "cvd", label: "CVD" },
  { id: "agent", label: "Complément d’agent" },
] as const;

export type AnalyzeSegment = {
  id: string;
  text: string;
  /** `null` = ponctuation / non étiquetable. */
  correctLabel: PhraseLabelId | null;
};

export type AnalyzeItem = {
  id: string;
  prompt: string;
  segments: readonly AnalyzeSegment[];
};

export type AnalyzeQuiz = {
  id: string;
  lessonId: string;
  title: string;
  intro: string;
  items: readonly AnalyzeItem[];
};

/** Placement élève : segmentId → labelId */
export type AnalyzePlacement = Record<string, PhraseLabelId>;

export const FORME_ACTIVE_PASSIVE_ANALYZE_QUIZ: AnalyzeQuiz = {
  id: "analyser-phrase",
  lessonId: "forme-active-passive",
  title: "Analyser la phrase",
  intro:
    "Glisse chaque étiquette sur le bon groupe de mots : sujet, verbe, CVD ou complément d’agent.",
  items: [
    {
      id: "an-a",
      prompt: "Place les étiquettes sur cette phrase active.",
      segments: [
        { id: "an-a-1", text: "Léa", correctLabel: "sujet" },
        { id: "an-a-2", text: "mange", correctLabel: "verbe" },
        { id: "an-a-3", text: "une pomme", correctLabel: "cvd" },
        { id: "an-a-4", text: ".", correctLabel: null },
      ],
    },
    {
      id: "an-b",
      prompt: "Place les étiquettes sur cette phrase passive.",
      segments: [
        { id: "an-b-1", text: "Le pain", correctLabel: "sujet" },
        { id: "an-b-2", text: "est préparé", correctLabel: "verbe" },
        { id: "an-b-3", text: "par le boulanger", correctLabel: "agent" },
        { id: "an-b-4", text: ".", correctLabel: null },
      ],
    },
    {
      id: "an-c",
      prompt: "Place les étiquettes sur cette phrase active.",
      segments: [
        { id: "an-c-1", text: "Les élèves", correctLabel: "sujet" },
        { id: "an-c-2", text: "lisent", correctLabel: "verbe" },
        { id: "an-c-3", text: "le roman", correctLabel: "cvd" },
        { id: "an-c-4", text: ".", correctLabel: null },
      ],
    },
    {
      id: "an-d",
      prompt: "Place les étiquettes sur cette phrase passive.",
      segments: [
        { id: "an-d-1", text: "La chanson", correctLabel: "sujet" },
        { id: "an-d-2", text: "est chantée", correctLabel: "verbe" },
        { id: "an-d-3", text: "par le chœur", correctLabel: "agent" },
        { id: "an-d-4", text: ".", correctLabel: null },
      ],
    },
    {
      id: "an-e",
      prompt: "Place les étiquettes sur cette phrase active.",
      segments: [
        { id: "an-e-1", text: "Le jardinier", correctLabel: "sujet" },
        { id: "an-e-2", text: "plante", correctLabel: "verbe" },
        { id: "an-e-3", text: "des fleurs", correctLabel: "cvd" },
        { id: "an-e-4", text: ".", correctLabel: null },
      ],
    },
    {
      id: "an-f",
      prompt: "Place les étiquettes sur cette phrase passive.",
      segments: [
        { id: "an-f-1", text: "Les devoirs", correctLabel: "sujet" },
        { id: "an-f-2", text: "sont corrigés", correctLabel: "verbe" },
        { id: "an-f-3", text: "par le professeur", correctLabel: "agent" },
        { id: "an-f-4", text: ".", correctLabel: null },
      ],
    },
  ],
};

const ANALYZE_QUIZZES: readonly AnalyzeQuiz[] = [FORME_ACTIVE_PASSIVE_ANALYZE_QUIZ];

export function listAnalyzeQuizzes(lessonId: string): readonly AnalyzeQuiz[] {
  return ANALYZE_QUIZZES.filter((q) => q.lessonId === lessonId && q.items.length > 0);
}

export function getAnalyzeQuiz(
  lessonId: string,
  exerciceParam?: string | null,
): AnalyzeQuiz | undefined {
  const quizzes = listAnalyzeQuizzes(lessonId);
  if (quizzes.length === 0) return undefined;
  if (!exerciceParam) return undefined;
  return quizzes.find((q) => q.id === exerciceParam);
}

export function gradeAnalyzeItem(
  item: AnalyzeItem,
  placement: AnalyzePlacement,
): boolean {
  for (const seg of item.segments) {
    if (seg.correctLabel == null) {
      if (placement[seg.id] != null) return false;
      continue;
    }
    if (placement[seg.id] !== seg.correctLabel) return false;
  }
  return true;
}

export function gradeAnalyzeQuiz(
  items: readonly AnalyzeItem[],
  answers: Record<string, AnalyzePlacement>,
): { score: number; total: number } {
  let score = 0;
  for (const item of items) {
    if (gradeAnalyzeItem(item, answers[item.id] ?? {})) score += 1;
  }
  return { score, total: items.length };
}

export function phraseLabelById(id: PhraseLabelId): string {
  return PHRASE_LABELS.find((l) => l.id === id)?.label ?? id;
}
