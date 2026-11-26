import { prisma } from "@/lib/db";
import { createSession, hashPassword } from "@/lib/auth";
import { error, json, validationError } from "@/lib/http";
import { registerSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const parsed = registerSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return validationError(parsed.error);
  const { password, ...data } = parsed.data;

  const taken = await prisma.user.findFirst({
    where: { OR: [{ username: data.username }, { email: data.email }] },
    select: { username: true },
  });
  if (taken) {
    return error(taken.username === data.username ? "Ese usuario ya existe" : "Ese email ya está registrado", 409);
  }

  const user = await prisma.user.create({
    data: { ...data, passwordHash: await hashPassword(password) },
    select: { id: true, username: true },
  });
  await createSession(user.id);
  return json({ user }, 201);
}
