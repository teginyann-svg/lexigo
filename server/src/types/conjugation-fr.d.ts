declare module "conjugation-fr" {
  export type ConjugationRow = {
    pronoun: string;
    pronounIndex: number;
    verb: string;
  };

  export function conjugate(
    verb: string,
    mode: string,
    tense: string,
    fGender?: boolean,
    forceAux?: string,
  ): ConjugationRow[];

  export function findTense(verb: string, input: string): ConjugationRow[];

  const conjugationFr: {
    conjugate: typeof conjugate;
    findTense: typeof findTense;
  };
  export default conjugationFr;
}
