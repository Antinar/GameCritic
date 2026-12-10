import { getCurrentUser } from "@/lib/auth";
import { getProfile } from "@/lib/queries";
import { error, json } from "@/lib/http";

export async function GET(_req: Request, { params }: { params: Promise<{ username: string }> }) {
  const viewer = await getCurrentUser();
  const profile = await getProfile((await params).username, viewer?.id);
  return profile ? json(profile) : error("Usuario no encontrado", 404);
}
