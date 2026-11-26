import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { error, json, requireUser } from "@/lib/http";

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const UPLOAD_DIR = path.join(process.cwd(), "uploads", "avatars");

// POST multipart/form-data con el campo "avatar".
// De momento se guarda en disco (carpeta uploads/, servida por src/app/uploads). En producción convendrá un
// almacenamiento de objetos (S3, Cloudinary...) cambiando solo esta ruta.
export async function POST(req: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;

  const form = await req.formData().catch(() => null);
  const file = form?.get("avatar");
  if (!(file instanceof File)) return error("Falta la imagen (campo 'avatar')");
  const ext = TYPES[file.type];
  if (!ext) return error("Formato no admitido: usa JPG, PNG o WebP", 415);
  if (file.size > MAX_BYTES) return error("La imagen no puede pasar de 2 MB", 413);

  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${user.id}-${randomBytes(6).toString("hex")}.${ext}`;
  await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));

  const avatarUrl = `/uploads/avatars/${name}`;
  await prisma.user.update({ where: { id: user.id }, data: { avatarUrl } });
  if (user.avatarUrl?.startsWith("/uploads/avatars/")) {
    await unlink(path.join(UPLOAD_DIR, path.basename(user.avatarUrl))).catch(() => {});
  }
  return json({ avatarUrl });
}
