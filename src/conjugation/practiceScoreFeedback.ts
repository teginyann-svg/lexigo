export type PracticeScoreTone = "excellent" | "strong" | "solid" | "growing" | "start";

export type PracticeScoreFeedback = {
  tone: PracticeScoreTone;
  /** Short heading under the donut. */
  title: string;
  /** Kind, varied encouragement for ages ~10–16. */
  body: string;
};

function pickFrom<T>(items: readonly T[], seed: number): T {
  const i = Math.abs(seed) % items.length;
  return items[i]!;
}

/** Stroke color for the score donut (Lexigo semantic tokens). */
export function practiceScoreRingColor(percent: number): string {
  if (percent >= 90) return "#00C875";
  if (percent >= 70) return "#6161FF";
  if (percent >= 50) return "#FDAB3D";
  return "#579BFC";
}

/**
 * Kind evaluation + varied copy for Verbox Entraînement score screen.
 * `seed` picks a stable variant for a given session result.
 */
export function getPracticeScoreFeedback(
  correct: number,
  total: number,
  seed: number,
): PracticeScoreFeedback {
  const safeTotal = Math.max(total, 1);
  const percent = Math.round((100 * Math.max(0, correct)) / safeTotal);

  if (percent >= 100) {
    return {
      tone: "excellent",
      title: pickFrom(
        ["Parfait !", "Sans faute !", "100 % — bravo !", "Tout juste !"],
        seed,
      ),
      body: pickFrom(
        [
          "Tu as tout trouvé. Tu maîtrises vraiment ces formes — continue comme ça !",
          "Impressionnant : aucune erreur. Tu peux être fier de ce travail.",
          "Carton plein ! Avec ce niveau, tu es prêt pour des défis encore plus costauds.",
          "Excellent travail. Garde cette concentration pour la prochaine série.",
        ],
        seed + 1,
      ),
    };
  }

  if (percent >= 85) {
    return {
      tone: "strong",
      title: pickFrom(
        ["Presque parfait !", "Excellent niveau !", "Tu y es presque !", "Super résultat !"],
        seed,
      ),
      body: pickFrom(
        [
          "Encore un petit effort et ce sera parfait. Relance une série pour viser les 100 %.",
          "Tu es tout près du sans-faute. Une nouvelle manche et tu peux tout rattraper.",
          "Très beau score. Vise l’excellence : refais un tour sur les formes qui résistent.",
          "Tu joues dans la cour des grands. Un dernier push et ce sera nickel.",
        ],
        seed + 1,
      ),
    };
  }

  if (percent >= 65) {
    return {
      tone: "solid",
      title: pickFrom(
        ["Bel effort !", "Bien joué !", "Tu progresses !", "Bon rythme !"],
        seed,
      ),
      body: pickFrom(
        [
          "Tu tiens déjà une bonne partie des formes. Un nouvel entraînement va encore solidifier ça.",
          "C’est solide. Regarde les erreurs, puis recommence — tu vas monter vite.",
          "Tu es sur la bonne voie. Continue : chaque série te rend plus à l’aise.",
          "Beau travail. Avec un peu de pratique en plus, tu vas viser plus haut sans stress.",
        ],
        seed + 1,
      ),
    };
  }

  if (percent >= 40) {
    return {
      tone: "growing",
      title: pickFrom(
        ["C’est un début utile !", "Tu apprends !", "On construit !", "Pas grave, on avance !"],
        seed,
      ),
      body: pickFrom(
        [
          "Personne ne réussit tout du premier coup. Reprends calmement : tu vas voir la différence.",
          "Tu as déjà des bonnes réponses. Une nouvelle série, sans pression, et ça va coller.",
          "Les conjugaisons, ça se muscle. Tu as le droit de te tromper — l’important, c’est de réessayer.",
          "Beau courage d’être allé jusqu’au bout. Entraîne-toi encore un peu, tu progresses déjà.",
        ],
        seed + 1,
      ),
    };
  }

  return {
    tone: "start",
    title: pickFrom(
      ["On recommence ensemble !", "Courage, tu vas y arriver !", "Chaque essai compte !", "Tu as osé — bravo !"],
      seed,
    ),
    body: pickFrom(
      [
        "Ce n’est pas grave. Choisis moins de temps ou moins de questions, puis remonte progressivement.",
        "Les verbes irréguliers sont costauds pour tout le monde. Reviens-y : tu vas t’améliorer.",
        "Tu as terminé la série, c’est déjà super. Un nouvel essai, plus léger, et tu gagnes en confiance.",
        "Pas de stress. Regarde Verbox pour revoir un verbe, puis refais un petit entraînement.",
      ],
      seed + 1,
    ),
  };
}
