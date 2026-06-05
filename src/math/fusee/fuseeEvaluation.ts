import {
  FUSEE_DISTANCE_GAIN,
  type FuseeErrorEntry,
  type FuseeGamePhase,
  type FuseeLevelConfig,
} from "./fuseeTypes";

export type FuseeMissionEvaluation = {
  headline: string;
  lines: string[];
};

function totalWrongCount(errors: readonly FuseeErrorEntry[]): number {
  return errors.reduce((sum, e) => sum + e.count, 0);
}

function estimateCorrectAnswers(distance: number): number {
  if (distance <= 0) return 0;
  return Math.max(1, Math.round(distance / FUSEE_DISTANCE_GAIN));
}

function accuracyPercent(correct: number, wrong: number): number {
  const attempts = correct + wrong;
  if (attempts <= 0) return 100;
  return Math.round((correct / attempts) * 100);
}

function formatFrenchList(items: readonly string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0]!;
  if (items.length === 2) return `${items[0]} et ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} et ${items[items.length - 1]}`;
}

function tablesWithMostErrors(
  errors: readonly FuseeErrorEntry[],
  missionTables: readonly number[],
): number[] {
  const byTable = new Map<number, number>();
  for (const e of errors) {
    if (!missionTables.includes(e.a)) continue;
    byTable.set(e.a, (byTable.get(e.a) ?? 0) + e.count);
  }
  return [...byTable.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([table]) => table);
}

function formatWeakFacts(errors: readonly FuseeErrorEntry[], limit = 4): string {
  const sorted = [...errors]
    .filter((e) => e.count > 0)
    .sort((a, b) => b.count - a.count || a.a - b.a || a.b - b.b)
    .slice(0, limit);
  if (sorted.length === 0) return "";
  return sorted
    .map((e) => {
      const label = `${e.a} × ${e.b}`;
      return e.count > 1 ? `${label} (${e.count} erreurs)` : label;
    })
    .join(", ");
}

function headlineForWin(accuracy: number, wrong: number): string {
  if (wrong === 0) return "Parcours sans faute";
  if (accuracy >= 92) return "Très bon niveau";
  if (accuracy >= 78) return "Bonne mission";
  if (accuracy >= 60) return "Mission réussie, avec des points à revoir";
  return "Mission réussie de justesse";
}

function headlineForLoss(wrong: number): string {
  if (wrong >= 8) return "Trop d'erreurs pour finir le voyage";
  return "Énergie épuisée avant la planète";
}

export function buildFuseeMissionEvaluation(
  phase: FuseeGamePhase,
  level: FuseeLevelConfig,
  distance: number,
  score: number,
  energy: number,
  errors: readonly FuseeErrorEntry[],
): FuseeMissionEvaluation {
  const wrong = totalWrongCount(errors);
  const correct = estimateCorrectAnswers(distance);
  const attempts = correct + wrong;
  const accuracy = accuracyPercent(correct, wrong);
  const weakTables = tablesWithMostErrors(errors, level.tables);
  const weakFactsText = formatWeakFacts(errors);
  const won = phase === "won";

  const lines: string[] = [];

  if (won) {
    lines.push(
      `${score} points · environ ${correct} bonne${correct > 1 ? "s" : ""} réponse${correct > 1 ? "s" : ""} sur ${attempts} (${accuracy} % de réussite).`,
    );
    if (wrong === 0) {
      lines.push(
        `Aucune erreur sur ${level.subtitle.toLowerCase()} : tu peux viser une mission plus exigeante ou rejouer pour garder le rythme.`,
      );
    } else {
      const tableLabels = weakTables.map((t) => `table de ${t}`);
      lines.push(
        `${wrong} erreur${wrong > 1 ? "s" : ""} au total. Tables les plus hésitantes : ${formatFrenchList(tableLabels)}.`,
      );
      if (weakFactsText) {
        lines.push(`À retravailler en priorité : ${weakFactsText}.`);
      }
      if (accuracy < 78) {
        lines.push(
          "Rejoue cette mission ou entraîne-toi sur ces tables avant de passer à la suivante.",
        );
      } else {
        lines.push("Encore quelques révisions ciblées et tu seras plus à l'aise.");
      }
    }
    if (energy < 55 && wrong > 0) {
      lines.push(
        `Énergie restante : ${energy} % — le vaisseau a subi des dégâts ; évite les erreurs pour rester hors du champ d'astéroïdes.`,
      );
    }
  } else {
    lines.push(
      `Parcours : ${distance} / ${level.targetDistance} u · ${score} points · ${wrong} erreur${wrong > 1 ? "s" : ""} (${accuracy} % de réussite sur les réponses données).`,
    );
    if (weakTables.length > 0) {
      const tableLabels = weakTables.map((t) => `table de ${t}`);
      lines.push(`Concentre-toi sur : ${formatFrenchList(tableLabels)}.`);
    }
    if (weakFactsText) {
      lines.push(`Calculs à revoir : ${weakFactsText}.`);
    }
    lines.push("Recommence quand tu te sens prêt(e) — les mêmes multiplications reviendront plus souvent.");
  }

  return {
    headline: won ? headlineForWin(accuracy, wrong) : headlineForLoss(wrong),
    lines,
  };
}
