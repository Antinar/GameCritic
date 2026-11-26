import Link from "next/link";
import { prisma } from "@/lib/db";
import { searchGames, searchUsers, type GameSort } from "@/lib/queries";
import { Avatar } from "@/components/Avatar";
import { GameGrid } from "@/components/GameCard";

type SP = Promise<{ q?: string; genre?: string; sort?: GameSort }>;

export default async function SearchPage({ searchParams }: { searchParams: SP }) {
  const { q = "", genre, sort } = await searchParams;
  const [games, users, genres] = await Promise.all([
    searchGames({ q, genre, sort }),
    searchUsers(q, 8),
    prisma.genre.findMany({ orderBy: { name: "asc" } }),
  ]);
  const link = (extra: Record<string, string | undefined>) =>
    "/search?" + new URLSearchParams(Object.entries({ q, genre, sort, ...extra }).filter(([, v]) => v) as [string, string][]);

  return (
    <>
      <h1>{q ? <>Resultados para “{q}”</> : "Explorar juegos"}</h1>
      <div className="tags">
        <Link href={link({ genre: undefined })} className={`tag ${!genre ? "tag-on" : ""}`}>Todos</Link>
        {genres.map((g) => (
          <Link key={g.id} href={link({ genre: g.slug })} className={`tag ${genre === g.slug ? "tag-on" : ""}`}>{g.name}</Link>
        ))}
      </div>
      <div className="tags">
        {(["popular", "rating", "recent", "title"] as const).map((s) => (
          <Link key={s} href={link({ sort: s })} className={`tag ${(sort ?? "popular") === s ? "tag-on" : ""}`}>
            {{ popular: "Populares", rating: "Mejor nota", recent: "Más nuevos", title: "A–Z" }[s]}
          </Link>
        ))}
      </div>

      {users.length > 0 && (
        <>
          <h2>Usuarios</h2>
          <ul className="user-list">
            {users.map((u) => (
              <li key={u.id}>
                <Link href={`/u/${u.username}`} className="user-row">
                  <Avatar user={u} size={40} />
                  <span><b>{u.username}</b> <span className="muted">{u.firstName} {u.lastName}</span></span>
                  <span className="muted small">{u._count.followers} seguidores</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>Juegos <span className="muted small">({games.total})</span></h2>
      <GameGrid games={games.games} />
    </>
  );
}
