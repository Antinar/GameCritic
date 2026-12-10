import { describe, expect, it } from "vitest";
import { z } from "zod";
import { libraryEntrySchema, registerSchema } from "./validation";
import { ageFrom } from "./age";

describe("registerSchema", () => {
  const ok = { firstName: "Ana", lastName: "García", birthDate: "1995-04-12", username: "Ana_G", email: "ANA@x.com", password: "12345678" };
  it("normaliza usuario y email a minúsculas", () => {
    const r = registerSchema.parse(ok);
    expect(r.username).toBe("ana_g");
    expect(r.email).toBe("ana@x.com");
  });
  it("da los errores en español", () => {
    const r = registerSchema.safeParse({ firstName: "Ana", birthDate: "no", email: "mal" });
    expect(r.success).toBe(false);
    const fields = z.flattenError(r.error!).fieldErrors;
    expect(fields.lastName).toEqual(["Obligatorio"]);
    expect(fields.birthDate).toEqual(["Fecha no válida"]);
    expect(fields.email).toEqual(["Email no válido"]);
  });
  it("rechaza contraseñas cortas y usuarios con caracteres raros", () => {
    expect(registerSchema.safeParse({ ...ok, password: "123" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...ok, username: "ana garcía" }).success).toBe(false);
  });
  it("exige al menos 14 años", () => {
    const d = new Date();
    const ymd = (years: number) => `${d.getFullYear() - years}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    expect(registerSchema.safeParse({ ...ok, birthDate: ymd(13) }).success).toBe(false);
    expect(registerSchema.safeParse({ ...ok, birthDate: ymd(15) }).success).toBe(true);
  });
});

describe("libraryEntrySchema", () => {
  it("solo permite horas si está terminado", () => {
    expect(libraryEntrySchema.safeParse({ status: "COMPLETED", hoursToComplete: 30 }).success).toBe(true);
    expect(libraryEntrySchema.safeParse({ status: "PLAYING", hoursToComplete: 30 }).success).toBe(false);
  });
  it("no permite platino en pendientes ni notas fuera de 1–10", () => {
    expect(libraryEntrySchema.safeParse({ status: "BACKLOG", platinum: true }).success).toBe(false);
    expect(libraryEntrySchema.safeParse({ status: "COMPLETED", rating: 11 }).success).toBe(false);
  });
});

describe("ageFrom", () => {
  it("cuenta años cumplidos", () => {
    expect(ageFrom(new Date("2000-06-15"), new Date("2026-06-14"))).toBe(25);
    expect(ageFrom(new Date("2000-06-15"), new Date("2026-06-15"))).toBe(26);
  });
});
