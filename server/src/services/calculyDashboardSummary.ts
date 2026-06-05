import {
  FABRIQUE_GAME_ID,
  type FabriqueProgressPayloadDto,
  fabriqueProgressPayloadSchema,
} from "../domain/fabriqueProgress";
import {
  FUSEE_GAME_ID,
  type FuseeProgressPayloadDto,
  fuseeProgressPayloadSchema,
} from "../domain/fuseeProgress";

export type CalculyGameActivity = {
  gameId: string;
  label: string;
  detail: string;
  updatedAt: string | null;
};

export type CalculyActivitySummary = {
  lastActivityAt: string | null;
  activeThisWeek: boolean;
  games: CalculyGameActivity[];
};

export type GameProgressRow = {
  game_id: string;
  annee: string;
  payload: unknown;
  updated_at: string | null;
};

function summarizeFabrique(payload: FabriqueProgressPayloadDto): string | null {
  const tables = Object.entries(payload.tables ?? {});
  let repairedCount = 0;
  let bestTable = 0;
  let bestTier = 0;

  for (const [key, tp] of tables) {
    const table = Number(key);
    if (!Number.isFinite(table) || tp.tierCompleted <= 0) continue;
    if (tp.tierCompleted >= 3) repairedCount += 1;
    if (tp.tierCompleted > bestTier || (tp.tierCompleted === bestTier && table > bestTable)) {
      bestTier = tp.tierCompleted;
      bestTable = table;
    }
  }

  if (repairedCount > 0) {
    return `${repairedCount} table${repairedCount > 1 ? "s" : ""} réparée${repairedCount > 1 ? "s" : ""}`;
  }
  if (bestTier > 0 && bestTable > 0) {
    return `Table de ${bestTable} · niveau ${bestTier}/3`;
  }
  return null;
}

function summarizeFusee(payload: FuseeProgressPayloadDto): string | null {
  const completed = payload.levelsCompleted ?? [];
  if (completed.length > 0) {
    return `${completed.length} niveau${completed.length > 1 ? "x" : ""} terminé${completed.length > 1 ? "s" : ""}`;
  }
  if (payload.lastLevel) {
    return `Niveau ${payload.lastLevel} en cours`;
  }
  return null;
}

function buildGameActivity(row: GameProgressRow): CalculyGameActivity | null {
  const updatedAt = row.updated_at ?? null;

  if (row.game_id === FABRIQUE_GAME_ID) {
    const payload = fabriqueProgressPayloadSchema.parse(row.payload ?? {});
    const detail = summarizeFabrique(payload);
    if (!detail) return null;
    return { gameId: FABRIQUE_GAME_ID, label: "Calculy", detail, updatedAt };
  }

  if (row.game_id === FUSEE_GAME_ID) {
    const payload = fuseeProgressPayloadSchema.parse(row.payload ?? {});
    const detail = summarizeFusee(payload);
    if (!detail) return null;
    return { gameId: FUSEE_GAME_ID, label: "Space Quest", detail, updatedAt };
  }

  return null;
}

export function calculyActivityForAnnee(
  rows: GameProgressRow[],
  annee: string,
  weekMs: number,
): CalculyActivitySummary {
  const games: CalculyGameActivity[] = [];

  for (const row of rows) {
    if (row.annee !== annee) continue;
    const activity = buildGameActivity(row);
    if (activity) games.push(activity);
  }

  games.sort((a, b) => {
    const aTime = a.updatedAt ? Date.parse(a.updatedAt) : 0;
    const bTime = b.updatedAt ? Date.parse(b.updatedAt) : 0;
    return bTime - aTime;
  });

  const lastActivityAt =
    games.length > 0
      ? games.reduce<string | null>((latest, game) => {
          if (!game.updatedAt) return latest;
          if (!latest || Date.parse(game.updatedAt) > Date.parse(latest)) return game.updatedAt;
          return latest;
        }, null)
      : null;

  const activeThisWeek =
    lastActivityAt !== null && Date.now() - Date.parse(lastActivityAt) <= weekMs;

  return { lastActivityAt, activeThisWeek, games };
}

function maxIsoTimestamp(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return Date.parse(a) >= Date.parse(b) ? a : b;
}

export function mergeActivityTimestamps(
  vocabLastActivityAt: string | null,
  calculyLastActivityAt: string | null,
): string | null {
  return maxIsoTimestamp(vocabLastActivityAt, calculyLastActivityAt);
}

export function isActiveThisWeek(lastActivityAt: string | null, weekMs: number): boolean {
  return lastActivityAt !== null && Date.now() - Date.parse(lastActivityAt) <= weekMs;
}
