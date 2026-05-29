export type SubjectFlagCode = "de" | "fr" | "en" | "it" | "la" | "neutral";

export function subjectToFlagCode(subject: string): SubjectFlagCode {
  const s = subject.trim().toLowerCase();
  if (s === "allemand") return "de";
  if (s === "français" || s === "francais") return "fr";
  if (s === "anglais") return "en";
  if (s === "italien") return "it";
  if (s === "latin") return "la";
  return "neutral";
}
