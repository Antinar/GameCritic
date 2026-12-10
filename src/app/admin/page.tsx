import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function AdminHome() {
  const [users, games, reviews, noCover, trueGamers, views] = await Promise.all([
    prisma.user.count(),
    prisma.game.count(),
    prisma.review.count(),
    prisma.game.count({ where: { coverUrl: null } }),
    prisma.user.count({ where: { trueGamer: true } }),
    prisma.pageView.count({ where: { createdAt: { gte: new Date(Date.now() - 7 * 86400000) } } }),
  ]);
  const cards = [
    ["Usuarios", users, "/admin/users"],
    ["Juegos", games, "/admin/games"],
    ["Reseñas", reviews, null],
    ["Juegos sin portada", noCover, "/admin/games?nocover=1"],
    ["TRUE GAMER", trueGamers, "/admin/users?tg=1"],
    ["Páginas vistas (7 días)", views, "/admin/analytics?d=7"],
  ] as const;
  return (
    <>
      <h1>Resumen</h1>
      <div className="stats">
        {cards.map(([label, value, href]) => {
          const body = (
            <>
              <span className="stat-label">{label}</span>
              <span className="stat-value">{value.toLocaleString("es-ES")}</span>
            </>
          );
          return href ? <Link key={label} href={href} className="stat">{body}</Link> : <div key={label} className="stat">{body}</div>;
        })}
      </div>
      <p><Link href="/admin/games/new" className="btn btn-primary">+ Añadir juego</Link></p>
    </>
  );
}
