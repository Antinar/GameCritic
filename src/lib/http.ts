import { NextResponse } from "next/server";
import type { ZodError } from "zod";
import { getCurrentUser, type CurrentUser } from "./auth";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const error = (message: string, status = 400) => NextResponse.json({ error: message }, { status });
export const validationError = (e: ZodError) =>
  NextResponse.json({ error: "Datos no válidos", fields: e.flatten().fieldErrors }, { status: 422 });

/** Devuelve el usuario o una respuesta 401 lista para devolver. */
export async function requireUser(): Promise<CurrentUser | NextResponse> {
  const user = await getCurrentUser();
  return user ?? error("Tienes que iniciar sesión", 401);
}
