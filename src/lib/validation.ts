import { z } from "zod";
import { ageFrom } from "./age";
import { SITE } from "./site";

// Mensajes por defecto en español.
z.config({
  customError: (issue) => {
    if (issue.code === "invalid_type" && issue.input === undefined) return "Obligatorio";
    if (issue.code === "invalid_type" && issue.expected === "date") return "Fecha no válida";
    return undefined; // mensaje por defecto de zod
  },
});

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, "Obligatorio").max(50),
  lastName: z.string().trim().min(1, "Obligatorio").max(80),
  birthDate: z.coerce
    .date()
    .refine((d) => d < new Date(), "La fecha debe ser pasada")
    .refine((d) => d.getFullYear() > 1900, "Fecha no válida")
    .refine((d) => ageFrom(d) >= SITE.minAge, `Tienes que tener al menos ${SITE.minAge} años`),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, "3–20 caracteres: letras, números o _"),
  email: z.string().trim().toLowerCase().pipe(z.email("Email no válido")),
  password: z.string().min(8, "Mínimo 8 caracteres").max(72),
});

export const loginSchema = z.object({
  login: z.string().trim().toLowerCase().min(1), // usuario o email
  password: z.string().min(1),
});

export const updateProfileSchema = z.object({
  firstName: z.string().trim().min(1).max(50).optional(),
  lastName: z.string().trim().min(1).max(80).optional(),
  bio: z.string().trim().max(300).nullable().optional(),
});

export const libraryEntrySchema = z
  .object({
    status: z.enum(["BACKLOG", "PLAYING", "COMPLETED", "ABANDONED"]),
    rating: z.number().int().min(1).max(10).nullable().optional(),
    hoursToComplete: z.number().positive().max(10000).nullable().optional(),
    platinum: z.boolean().optional(),
  })
  .refine((v) => v.status === "COMPLETED" || v.hoursToComplete == null, {
    error: "Las horas solo se indican si lo has terminado",
    path: ["hoursToComplete"],
  })
  .refine((v) => v.status !== "BACKLOG" || !v.platinum, {
    error: "No puedes tener el platino de un juego pendiente",
    path: ["platinum"],
  });

export const reviewSchema = z.object({
  body: z.string().trim().min(1, "Escribe algo").max(5000),
  spoilers: z.boolean().optional(),
});

// ─── Administración ─────────────────────────────────────────────────────────

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null)
    .nullable()
    .optional();

export const gameSchema = z.object({
  title: z.string().trim().min(1, "Obligatorio").max(150),
  description: z.string().trim().min(1, "Obligatorio").max(10000),
  releaseDate: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? new Date(v) : null))
    .refine((d) => d === null || !Number.isNaN(d.getTime()), "Fecha no válida"),
  developer: optionalText(120),
  publisher: optionalText(120),
  genreIds: z.array(z.string()).max(20),
  coverUrl: optionalText(500).refine(
    (v) => v == null || /^https:\/\//.test(v) || v.startsWith("/"),
    "Tiene que ser una URL https://... o una ruta como /covers/juego.jpg",
  ),
});

export const nameSchema = z.string().trim().min(1, "Obligatorio").max(120);
