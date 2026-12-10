import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getGameReviews } from "@/lib/queries";
import { error, json, requireUser, validationError } from "@/lib/http";
import { reviewSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ slug: string }> };

// GET /api/games/:slug/reviews?sort=popular|recent
export async function GET(req: Request, ctx: Ctx) {
  const game = await prisma.game.findUnique({ where: { slug: (await ctx.params).slug }, select: { id: true } });
  if (!game) return error("Juego no encontrado", 404);
  const viewer = await getCurrentUser();
  const sort = new URL(req.url).searchParams.get("sort") === "recent" ? "recent" : "popular";
  return json(await getGameReviews(game.id, viewer?.id, sort));
}

// PUT: crea o edita la reseña del usuario para este juego.
export async function PUT(req: Request, ctx: Ctx) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const game = await prisma.game.findUnique({ where: { slug: (await ctx.params).slug }, select: { id: true } });
  if (!game) return error("Juego no encontrado", 404);

  const parsed = reviewSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return validationError(parsed.error);
  const data = { body: parsed.data.body, spoilers: parsed.data.spoilers ?? false };

  const review = await prisma.review.upsert({
    where: { userId_gameId: { userId: user.id, gameId: game.id } },
    create: { userId: user.id, gameId: game.id, ...data },
    update: data,
  });
  return json({ review });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const game = await prisma.game.findUnique({ where: { slug: (await ctx.params).slug }, select: { id: true } });
  if (!game) return error("Juego no encontrado", 404);
  await prisma.review.deleteMany({ where: { userId: user.id, gameId: game.id } });
  return json({ ok: true });
}
