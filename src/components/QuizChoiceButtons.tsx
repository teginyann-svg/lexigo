import { Button } from "antd";
import {
  resolveWordClassFromChoice,
  wordClassCssModifier,
} from "../francais/grammaire/wordClassColors";

export type QuizChoiceOption = {
  id: string;
  label: string;
};

type Props = {
  choices: readonly QuizChoiceOption[];
  value?: string;
  disabled?: boolean;
  onChange: (choiceId: string) => void;
  /** Accessible name for the choice group. */
  "aria-label"?: string;
  className?: string;
  /**
   * Si true, colore le fond selon la classe grammaticale (libellé Nom, Verbe…).
   * Sans effet si le choix n’est pas une classe de mots.
   */
  colorByWordClass?: boolean;
};

/** Grands boutons de choix pour les QCM (à la place des radios). */
export function QuizChoiceButtons(props: Props) {
  const { choices, value, disabled, onChange, className, colorByWordClass } = props;
  const ariaLabel = props["aria-label"] ?? "Choix de réponse";

  return (
    <div
      className={["lexigo-quiz-choice-buttons", className].filter(Boolean).join(" ")}
      role="group"
      aria-label={ariaLabel}
    >
      {choices.map((choice) => {
        const selected = value === choice.id;
        const wordClass =
          colorByWordClass === true ? resolveWordClassFromChoice(choice) : null;
        return (
          <Button
            key={choice.id}
            type="default"
            size="large"
            disabled={disabled}
            aria-pressed={selected}
            className={[
              "lexigo-quiz-choice-btn",
              selected ? "lexigo-quiz-choice-btn--selected" : "",
              wordClass ? wordClassCssModifier(wordClass) : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={() => {
              if (!disabled) onChange(choice.id);
            }}
          >
            {choice.label}
          </Button>
        );
      })}
    </div>
  );
}
