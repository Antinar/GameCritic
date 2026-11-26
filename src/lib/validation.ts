import { z } from "zod";

// Mensajes por defecto en español.
z.setErrorMap((issue, ctx) => {
  if (issue.code === "invalid_type" && issue.received === "undefined") return { message: "Obligatorio" };
  if (issue.code === "invalid_date") return { message: "Fecha no válida" };
  return { message: ctx.defaultError };
});

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, "Obligatorio").max(50),
  lastName: z.string().trim().min(1, "Obligatorio").max(80),
  birthDate: z.coerce
    .date()
    .refine((d) => d < new Date(), "La fecha debe ser pasada")
    .refine((d) => d.getFullYear() > 1900, "Fecha no válida"),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, "3–20 caracteres: letras, números o _"),
  email: z.string().trim().toLowerCase().email("Email no válido"),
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
    message: "Las horas solo se indican si lo has terminado",
    path: ["hoursToComplete"],
  })
  .refine((v) => v.status !== "BACKLOG" || !v.platinum, {
    message: "No puedes tener el platino de un juego pendiente",
    path: ["platinum"],
  });

export const reviewSchema = z.object({
  body: z.string().trim().min(1, "Escribe algo").max(5000),
  spoilers: z.boolean().optional(),
});
