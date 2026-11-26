import { searchGames } from "@/lib/queries";
import { json } from "@/lib/http";

// GET /api/games?q=zelda&genre=rpg&sort=rating|popular|recent|title&page=1
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  return json(
    await searchGames({
      q: p.get("q") ?? undefined,
      genre: p.get("genre") ?? undefined,
      sort: (p.get("sort") as never) ?? undefined,
      page: Number(p.get("page") ?? 1),
    }),
  );
}
