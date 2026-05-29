import { subjectToFlagCode } from "./subjectFlags";

type SubjectFlagProps = {
  subject: string;
  className?: string;
};

/** Drapeau 25×16 selon la matière (CSS, pas de sprite Figma). */
export function SubjectFlag({ subject, className }: SubjectFlagProps) {
  const code = subjectToFlagCode(subject);
  const extra = className ? ` ${className}` : "";
  return <span className={`lexigo-subject-flag lexigo-subject-flag--${code}${extra}`} aria-hidden />;
}
