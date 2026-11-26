import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { error, json, requireUser } from "@/lib/http";

type Ctx = { params: Promise<{ slug: string }> };

async function toggle(ctx: Ctx, on: boolean) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const game = await prisma.game.findUnique({ where: { slug: (await ctx.params).slug }, select: { id: true } });
  if (!game) return error("Juego no encontrado", 404);

  const key = { userId: user.id, gameId: game.id };
  const favoriteCount = await prisma.$transaction(async (tx) => {
    if (on) await tx.favorite.upsert({ where: { userId_gameId: key }, create: key, update: {} });
    else await tx.favorite.deleteMany({ where: key });
    const count = await tx.favorite.count({ where: { gameId: game.id } });
    await tx.game.update({ where: { id: game.id }, data: { favoriteCount: count } });
    return count;
  });
  return json({ favorite: on, favoriteCount });
}

export const POST = (_req: Request, ctx: Ctx) => toggle(ctx, true);
export const DELETE = (_req: Request, ctx: Ctx) => toggle(ctx, false);
