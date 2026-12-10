import { readFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_ROOT } from "@/lib/storage";

const KINDS = new Set(["avatars", "covers"]);
const TYPES: Record<string, string> = { ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };

// Sirve las imágenes subidas (Next solo sirve public/ con lo que había al compilar).
export async function GET(_req: Request, { params }: { params: Promise<{ kind: string; file: string }> }) {
  const { kind, file } = await params;
  const name = path.basename(file); // evita ../
  const type = TYPES[path.extname(name)];
  if (!KINDS.has(kind) || !type) return new Response("Not found", { status: 404 });
  try {
    const data = await readFile(path.join(UPLOAD_ROOT, kind, name));
    return new Response(data, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
