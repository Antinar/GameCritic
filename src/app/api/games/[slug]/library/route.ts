import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { recalculateGameStats } from "@/lib/game-stats";
import { error, json, requireUser, validationError } from "@/lib/http";
import { libraryEntrySchema } from "@/lib/validation";

type Ctx = { params: Promise<{ slug: string }> };

const findGame = async (ctx: Ctx) =>
  prisma.game.findUnique({ where: { slug: (await ctx.params).slug }, select: { id: true } });

// PUT: crea o actualiza la ficha del usuario con este juego (estado, nota, horas, platino).
// Para añadirlo a pendientes: { "status": "BACKLOG" }
export async function PUT(req: Request, ctx: Ctx) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const game = await findGame(ctx);
  if (!game) return error("Juego no encontrado", 404);

  const parsed = libraryEntrySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return validationError(parsed.error);
  const data = {
    status: parsed.data.status,
    rating: parsed.data.rating ?? null,
    hoursToComplete: parsed.data.hoursToComplete ?? null,
    platinum: parsed.data.platinum ?? false,
  };

  const [entry, updatedGame] = await prisma.$transaction(async (tx) => {
    const entry = await tx.userGame.upsert({
      where: { userId_gameId: { userId: user.id, gameId: game.id } },
      create: { userId: user.id, gameId: game.id, ...data },
      update: data,
    });
    return [entry, await recalculateGameStats(game.id, tx)] as const;
  });
  return json({ entry, game: updatedGame });
}

// DELETE: quita el juego de la biblioteca del usuario.
export async function DELETE(_req: Request, ctx: Ctx) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const game = await findGame(ctx);
  if (!game) return error("Juego no encontrado", 404);

  const updatedGame = await prisma.$transaction(async (tx) => {
    await tx.userGame.deleteMany({ where: { userId: user.id, gameId: game.id } });
    return recalculateGameStats(game.id, tx);
  });
  return json({ game: updatedGame });
}
