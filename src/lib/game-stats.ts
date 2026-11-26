import type { PlayStatus, Prisma, PrismaClient } from "@prisma/client";
import { prisma as defaultPrisma } from "./db";

export type Entry = {
  status: PlayStatus;
  rating: number | null;
  hoursToComplete: number | null;
  platinum: boolean;
};

export type GameStats = {
  ratingAvg: number | null;
  ratingCount: number;
  avgCompletionHours: number | null;
  playerCount: number;
  completionRate: number | null;
  abandonRate: number | null;
  platinumRate: number | null;
  backlogCount: number;
};

const round = (n: number, decimals = 1) => {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
};

const pct = (part: number, total: number) => (total === 0 ? null : round((part / total) * 100));

/**
 * Calcula las estadísticas de un juego a partir de las fichas de los usuarios.
 * - "Jugadores" son quienes lo han empezado (jugando, terminado o abandonado);
 *   los que solo lo tienen pendiente no cuentan para los porcentajes.
 * - Las horas medias solo usan fichas terminadas que indican horas.
 */
export function computeGameStats(entries: Entry[]): GameStats {
  const players = entries.filter((e) => e.status !== "BACKLOG");
  const completed = players.filter((e) => e.status === "COMPLETED");
  const abandoned = players.filter((e) => e.status === "ABANDONED");
  const platinum = players.filter((e) => e.platinum);
  const ratings = entries.map((e) => e.rating).filter((r): r is number => r != null);
  const hours = completed
    .map((e) => e.hoursToComplete)
    .filter((h): h is number => h != null && h > 0);

  const avg = (xs: number[]) => (xs.length ? round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);

  return {
    ratingAvg: avg(ratings),
    ratingCount: ratings.length,
    avgCompletionHours: avg(hours),
    playerCount: players.length,
    completionRate: pct(completed.length, players.length),
    abandonRate: pct(abandoned.length, players.length),
    platinumRate: pct(platinum.length, players.length),
    backlogCount: entries.length - players.length,
  };
}

type Db = PrismaClient | Prisma.TransactionClient;

/** Recalcula y guarda los campos autocalculados de un juego. */
export async function recalculateGameStats(gameId: string, db: Db = defaultPrisma) {
  const [entries, favoriteCount] = await Promise.all([
    db.userGame.findMany({
      where: { gameId },
      select: { status: true, rating: true, hoursToComplete: true, platinum: true },
    }),
    db.favorite.count({ where: { gameId } }),
  ]);
  const stats = computeGameStats(entries);
  return db.game.update({ where: { id: gameId }, data: { ...stats, favoriteCount } });
}
