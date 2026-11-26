import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { Cover } from "@/components/Cover";
import { Pagination } from "@/components/Pagination";

const PAGE_SIZE = 30;
type SP = Promise<{ q?: string; page?: string; nocover?: string; saved?: string }>;

export default async function AdminGames({ searchParams }: { searchParams: SP }) {
  const { q = "", page: p, nocover, saved } = await searchParams;
  const page = Math.max(1, Number(p) || 1);
  const where: Prisma.GameWhereInput = {
    ...(q ? { title: { contains: q.trim(), mode: "insensitive" } } : {}),
    ...(nocover ? { coverUrl: null } : {}),
  };
  const [games, total] = await Promise.all([
    prisma.game.findMany({
      where,
      orderBy: { title: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { id: true, slug: true, title: true, coverUrl: true, releaseDate: true, playerCount: true, ratingAvg: true, developer: { select: { name: true } } },
    }),
    prisma.game.count({ where }),
  ]);

  return (
    <>
      <div className="admin-head">
        <h1>Juegos <span className="muted small">({total.toLocaleString("es-ES")})</span></h1>
        <Link href="/admin/games/new" className="btn btn-primary">+ Añadir juego</Link>
      </div>
      {saved && <p className="notice">Guardado: {saved}</p>}
      <form className="row admin-filter">
        <input name="q" defaultValue={q} placeholder="Buscar por título…" />
        <label className="inline"><input type="checkbox" name="nocover" value="1" defaultChecked={!!nocover} /> Solo sin portada</label>
        <button className="btn btn-ghost">Filtrar</button>
      </form>
      <table className="table">
        <thead><tr><th></th><th>Título</th><th>Año</th><th>Desarrolladora</th><th>Jugadores</th><th>Nota</th><th></th></tr></thead>
        <tbody>
          {games.map((g) => (
            <tr key={g.id}>
              <td className="thumb"><Cover title={g.title} url={g.coverUrl} /></td>
              <td><Link href={`/games/${g.slug}`}>{g.title}</Link></td>
              <td>{g.releaseDate?.getFullYear() ?? "—"}</td>
              <td>{g.developer?.name ?? "—"}</td>
              <td>{g.playerCount}</td>
              <td>{g.ratingAvg != null ? `★ ${(g.ratingAvg / 2).toFixed(1)}` : "—"}</td>
              <td><Link href={`/admin/games/${g.id}`} className="btn btn-ghost btn-small">Editar</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={page} pageSize={PAGE_SIZE} total={total} basePath="/admin/games" params={{ q, nocover }} />
    </>
  );
}
