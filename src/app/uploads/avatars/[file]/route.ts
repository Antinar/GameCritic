import { readFile } from "node:fs/promises";
import path from "node:path";

const DIR = path.join(process.cwd(), "uploads", "avatars");
const TYPES: Record<string, string> = { ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };

// Sirve las fotos de perfil subidas. (Next solo sirve public/ con lo que había al compilar.)
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const name = path.basename((await params).file); // evita ../
  const type = TYPES[path.extname(name)];
  if (!type) return new Response("Not found", { status: 404 });
  try {
    const data = await readFile(path.join(DIR, name));
    return new Response(data, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
