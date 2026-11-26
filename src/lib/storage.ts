import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Almacenamiento de imágenes subidas (fotos de perfil y portadas).
 * Ahora guarda en disco, en la carpeta uploads/, y las sirve src/app/uploads.
 * Para producción a gran escala se cambia solo este fichero por un almacenamiento
 * de objetos (S3, Cloudflare R2, Cloudinary...) sin tocar el resto de la app.
 */

export type UploadKind = "avatars" | "covers";

export const UPLOAD_ROOT = path.join(process.cwd(), "uploads");
export const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const MAX_IMAGE_BYTES: Record<UploadKind, number> = { avatars: 2 * 1024 * 1024, covers: 5 * 1024 * 1024 };

export class UploadError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

/** Valida y guarda una imagen. Devuelve la URL pública. */
export async function saveImage(kind: UploadKind, file: File, prefix: string): Promise<string> {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new UploadError("Formato no admitido: usa JPG, PNG o WebP", 415);
  const max = MAX_IMAGE_BYTES[kind];
  if (file.size > max) throw new UploadError(`La imagen no puede pasar de ${max / 1024 / 1024} MB`, 413);

  const dir = path.join(UPLOAD_ROOT, kind);
  await mkdir(dir, { recursive: true });
  const safePrefix = prefix.replace(/[^a-z0-9-]/gi, "").slice(0, 60) || "img";
  const name = `${safePrefix}-${randomBytes(6).toString("hex")}.${ext}`;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${kind}/${name}`;
}

/** Borra una imagen subida antes. Ignora URLs externas o de public/. */
export async function deleteImage(url: string | null | undefined) {
  const m = url?.match(/^\/uploads\/(avatars|covers)\/([^/]+)$/);
  if (!m) return;
  await unlink(path.join(UPLOAD_ROOT, m[1], path.basename(m[2]))).catch(() => {});
}
