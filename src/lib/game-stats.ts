import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma as defaultPrisma } from "./db";

/** Totales de las fichas de un juego, tal como salen de la base de datos. */
export type GameAggregates = {
  players: number; // lo han empezado: jugando, terminado o abandonado
  backlog: number; // solo lo tienen pendiente
  completed: number;
  abandoned: number;
  platinum: number;
  ratingAvg: number | null;
  ratingCount: number;
  hoursAvg: number | null; // media de horas de quienes lo terminaron e indicaron horas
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

const round1 = (n: number) => Math.round(n * 10) / 10;
const pct = (part: number, total: number) => (total === 0 ? null : round1((part / total) * 100));

/**
 * Convierte los totales en los campos autocalculados del juego.
 * Los porcentajes se calculan sobre quienes lo han empezado: los pendientes no cuentan.
 */
export function buildGameStats(a: GameAggregates): GameStats {
  return {
    ratingAvg: a.ratingAvg == null ? null : round1(a.ratingAvg),
    ratingCount: a.ratingCount,
    avgCompletionHours: a.hoursAvg == null ? null : round1(a.hoursAvg),
    playerCount: a.players,
    completionRate: pct(a.completed, a.players),
    abandonRate: pct(a.abandoned, a.players),
    platinumRate: pct(a.platinum, a.players),
    backlogCount: a.backlog,
  };
}

type Db = PrismaClient | Prisma.TransactionClient;

/**
 * Recalcula y guarda los campos autocalculados de un juego.
 * Todo se agrega dentro de PostgreSQL en una sola consulta (usa el índice gameId+status),
 * así no traemos a memoria las fichas aunque un juego tenga cientos de miles.
 */
export async function recalculateGameStats(gameId: string, db: Db = defaultPrisma) {
  const [row] = await db.$queryRaw<
    {
      players: bigint;
      backlog: bigint;
      completed: bigint;
      abandoned: bigint;
      platinum: bigint;
      rating_avg: number | null;
      rating_count: bigint;
      hours_avg: number | null;
    }[]
  >`
    SELECT
      count(*) FILTER (WHERE status <> 'BACKLOG')                           AS players,
      count(*) FILTER (WHERE status = 'BACKLOG')                            AS backlog,
      count(*) FILTER (WHERE status = 'COMPLETED')                          AS completed,
      count(*) FILTER (WHERE status = 'ABANDONED')                          AS abandoned,
      count(*) FILTER (WHERE platinum AND status <> 'BACKLOG')              AS platinum,
      avg(rating)::float8                                                   AS rating_avg,
      count(rating)                                                         AS rating_count,
      (avg("hoursToComplete") FILTER (
        WHERE status = 'COMPLETED' AND "hoursToComplete" > 0))::float8      AS hours_avg
    FROM "UserGame"
    WHERE "gameId" = ${gameId}
  `;
  const favoriteCount = await db.favorite.count({ where: { gameId } });
  const stats = buildGameStats({
    players: Number(row.players),
    backlog: Number(row.backlog),
    completed: Number(row.completed),
    abandoned: Number(row.abandoned),
    platinum: Number(row.platinum),
    ratingAvg: row.rating_avg,
    ratingCount: Number(row.rating_count),
    hoursAvg: row.hours_avg,
  });
  return db.game.update({ where: { id: gameId }, data: { ...stats, favoriteCount } });
}
