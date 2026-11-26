import { getCurrentUser } from "@/lib/auth";
import { getGameDetail } from "@/lib/queries";
import { error, json } from "@/lib/http";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const viewer = await getCurrentUser();
  const game = await getGameDetail((await params).slug, viewer?.id);
  return game ? json(game) : error("Juego no encontrado", 404);
}
