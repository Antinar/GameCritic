import { describe, expect, it } from "vitest";
import { buildGameStats, type GameAggregates } from "./game-stats";

const agg = (a: Partial<GameAggregates> = {}): GameAggregates => ({
  players: 0, backlog: 0, completed: 0, abandoned: 0, platinum: 0,
  ratingAvg: null, ratingCount: 0, hoursAvg: null, ...a,
});

describe("buildGameStats", () => {
  it("devuelve valores vacíos sin actividad", () => {
    expect(buildGameStats(agg())).toEqual({
      ratingAvg: null, ratingCount: 0, avgCompletionHours: null, playerCount: 0,
      completionRate: null, abandonRate: null, platinumRate: null, backlogCount: 0,
    });
  });

  it("calcula los porcentajes sobre quienes lo han empezado", () => {
    const s = buildGameStats(agg({ players: 4, backlog: 2, completed: 2, abandoned: 1, platinum: 1, ratingAvg: 7, ratingCount: 3, hoursAvg: 50 }));
    expect(s.playerCount).toBe(4);
    expect(s.backlogCount).toBe(2);
    expect(s.completionRate).toBe(50);
    expect(s.abandonRate).toBe(25);
    expect(s.platinumRate).toBe(25);
    expect(s.avgCompletionHours).toBe(50);
    expect(s.ratingAvg).toBe(7);
  });

  it("redondea a un decimal", () => {
    const s = buildGameStats(agg({ players: 3, completed: 1, ratingAvg: 6.6666, hoursAvg: 10.6666 }));
    expect(s.completionRate).toBe(33.3);
    expect(s.ratingAvg).toBe(6.7);
    expect(s.avgCompletionHours).toBe(10.7);
  });
});
