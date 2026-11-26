import { prisma } from "@/lib/db";

/** Datos que necesita el formulario de juego (géneros y nombres de compañías). */
export async function formOptions() {
  const [genres, companies] = await Promise.all([
    prisma.genre.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.company.findMany({ orderBy: { name: "asc" }, select: { name: true }, take: 2000 }),
  ]);
  return { genres, companies: companies.map((c) => c.name) };
}
