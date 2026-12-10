import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { error, json, requireUser } from "@/lib/http";
import { deleteImage, saveImage, UploadError } from "@/lib/storage";

// POST multipart/form-data con el campo "avatar" (JPG, PNG o WebP, máx. 2 MB).
export async function POST(req: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;

  const form = await req.formData().catch(() => null);
  const file = form?.get("avatar");
  if (!(file instanceof File) || file.size === 0) return error("Falta la imagen (campo 'avatar')");

  try {
    const avatarUrl = await saveImage("avatars", file, user.id);
    await prisma.user.update({ where: { id: user.id }, data: { avatarUrl } });
    await deleteImage(user.avatarUrl);
    return json({ avatarUrl });
  } catch (e) {
    if (e instanceof UploadError) return error(e.message, e.status);
    throw e;
  }
}
