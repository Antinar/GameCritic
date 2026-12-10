import { describe, expect, it } from "vitest";
import { checkTestCard, luhn, validExpiry } from "./card";

const now = new Date("2026-12-10");

describe("tarjeta del pago simulado", () => {
  it("Luhn", () => {
    expect(luhn("4242424242424242")).toBe(true);
    expect(luhn("4242424242424241")).toBe(false);
    expect(luhn("abc")).toBe(false);
  });

  it("caducidad", () => {
    expect(validExpiry("12/26", now)).toBe(true); // vale hasta fin de mes
    expect(validExpiry("11/26", now)).toBe(false);
    expect(validExpiry("13/30", now)).toBe(false);
    expect(validExpiry("1230", now)).toBe(false);
  });

  it("acepta 4242 y rechaza la tarjeta de rechazo", () => {
    expect(checkTestCard({ number: "4242 4242 4242 4242", expiry: "01/30", cvc: "123" }, now)).toEqual({ ok: true });
    expect(checkTestCard({ number: "4000 0000 0000 0002", expiry: "01/30", cvc: "123" }, now)).toMatchObject({ ok: false, field: "number" });
    expect(checkTestCard({ number: "4242424242424242", expiry: "01/30", cvc: "1" }, now)).toMatchObject({ ok: false, field: "cvc" });
  });
});
