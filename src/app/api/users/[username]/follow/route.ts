import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { error, json, requireUser } from "@/lib/http";

type Ctx = { params: Promise<{ username: string }> };

async function toggle(ctx: Ctx, on: boolean) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const target = await prisma.user.findUnique({
    where: { username: (await ctx.params).username },
    select: { id: true },
  });
  if (!target) return error("Usuario no encontrado", 404);
  if (target.id === user.id) return error("No puedes seguirte a ti mismo", 400);

  const key = { followerId: user.id, followingId: target.id };
  if (on) await prisma.follow.upsert({ where: { followerId_followingId: key }, create: key, update: {} });
  else await prisma.follow.deleteMany({ where: key });
  const followers = await prisma.follow.count({ where: { followingId: target.id } });
  return json({ following: on, followers });
}

export const POST = (_req: Request, ctx: Ctx) => toggle(ctx, true);
export const DELETE = (_req: Request, ctx: Ctx) => toggle(ctx, false);
