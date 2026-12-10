import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { json, requireUser, validationError } from "@/lib/http";
import { updateProfileSchema } from "@/lib/validation";

export async function PATCH(req: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const parsed = updateProfileSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return validationError(parsed.error);
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: parsed.data,
    select: { id: true, username: true, firstName: true, lastName: true, bio: true, avatarUrl: true },
  });
  return json({ user: updated });
}
