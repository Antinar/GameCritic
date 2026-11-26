import { describe, expect, it } from "vitest";
import { computeGameStats, type Entry } from "./game-stats";

const e = (status: Entry["status"], extra: Partial<Entry> = {}): Entry => ({
  status, rating: null, hoursToComplete: null, platinum: false, ...extra,
});

describe("computeGameStats", () => {
  it("devuelve valores vacíos sin actividad", () => {
    expect(computeGameStats([])).toEqual({
      ratingAvg: null, ratingCount: 0, avgCompletionHours: null, playerCount: 0,
      completionRate: null, abandonRate: null, platinumRate: null, backlogCount: 0,
    });
  });

  it("no cuenta los pendientes como jugadores en los porcentajes", () => {
    const s = computeGameStats([
      e("COMPLETED", { rating: 10, hoursToComplete: 40, platinum: true }),
      e("COMPLETED", { rating: 8, hoursToComplete: 60 }),
      e("ABANDONED", { rating: 3 }),
      e("PLAYING"),
      e("BACKLOG"),
      e("BACKLOG"),
    ]);
    expect(s.playerCount).toBe(4);
    expect(s.backlogCount).toBe(2);
    expect(s.completionRate).toBe(50);
    expect(s.abandonRate).toBe(25);
    expect(s.platinumRate).toBe(25);
    expect(s.avgCompletionHours).toBe(50);
    expect(s.ratingAvg).toBe(7);
    expect(s.ratingCount).toBe(3);
  });

  it("ignora las horas de quien no lo ha terminado y redondea a un decimal", () => {
    const s = computeGameStats([
      e("COMPLETED", { hoursToComplete: 10 }),
      e("COMPLETED", { hoursToComplete: 11 }),
      e("COMPLETED", { hoursToComplete: 11 }),
      e("ABANDONED", { hoursToComplete: 500 }),
    ]);
    expect(s.avgCompletionHours).toBe(10.7);
    expect(s.completionRate).toBe(75);
  });
});
