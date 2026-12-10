import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { error, json, requireUser } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

async function toggle(ctx: Ctx, on: boolean) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const reviewId = (await ctx.params).id;
  const review = await prisma.review.findUnique({ where: { id: reviewId }, select: { userId: true } });
  if (!review) return error("Reseña no encontrada", 404);
  if (review.userId === user.id) return error("No puedes dar like a tu propia reseña", 403);

  const key = { userId: user.id, reviewId };
  const likeCount = await prisma.$transaction(async (tx) => {
    if (on) await tx.reviewLike.upsert({ where: { userId_reviewId: key }, create: key, update: {} });
    else await tx.reviewLike.deleteMany({ where: key });
    const count = await tx.reviewLike.count({ where: { reviewId } });
    await tx.review.update({ where: { id: reviewId }, data: { likeCount: count } });
    return count;
  });
  return json({ liked: on, likeCount });
}

export const POST = (_req: Request, ctx: Ctx) => toggle(ctx, true);
export const DELETE = (_req: Request, ctx: Ctx) => toggle(ctx, false);
