import { prisma } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";
import { error, json, validationError } from "@/lib/http";
import { loginSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const parsed = loginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return validationError(parsed.error);
  const { login, password } = parsed.data;

  const user = await prisma.user.findFirst({ where: { OR: [{ username: login }, { email: login }] } });
  // Mismo mensaje en ambos casos para no revelar qué usuarios existen.
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return error("Usuario o contraseña incorrectos", 401);
  }
  await createSession(user.id);
  return json({ user: { id: user.id, username: user.username } });
}
