import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getGameDetail, getGameReviews } from "@/lib/queries";
import { Avatar } from "@/components/Avatar";
import { Cover } from "@/components/Cover";
import { GameActions } from "@/components/GameActions";
import { LikeButton } from "@/components/LikeButton";
import { ReviewForm } from "@/components/ReviewForm";
import { UserName } from "@/components/UserName";

const fmtPct = (n: number | null) => (n == null ? "—" : `${n.toLocaleString("es-ES")} %`);

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const viewer = await getCurrentUser();
  const game = await getGameDetail((await params).slug, viewer?.id);
  if (!game) notFound();
  const reviews = await getGameReviews(game.id, viewer?.id);

  const stats = [
    ["Nota media", game.ratingAvg == null ? "—" : `★ ${(game.ratingAvg / 2).toFixed(1)}`, `${game.ratingCount} votos`],
    ["Duración media", game.avgCompletionHours == null ? "—" : `${game.avgCompletionHours} h`, "para pasárselo"],
    ["Lo terminan", fmtPct(game.completionRate), `de ${game.playerCount} jugadores`],
    ["Lo abandonan", fmtPct(game.abandonRate), ""],
    ["Platino", fmtPct(game.platinumRate), ""],
    ["Favorito de", String(game.favoriteCount), `${game.backlogCount} lo tienen pendiente`],
  ];

  return (
    <article className="game-page">
      <div className="game-head">
        <Cover title={game.title} url={game.coverUrl} large />
        <div>
          <h1>
            {game.title} {game.releaseDate && <span className="muted">({game.releaseDate.getFullYear()})</span>}
          </h1>
          <p className="muted">
            {game.developer && <>Desarrollado por <b>{game.developer.name}</b></>}
            {game.publisher && <> · Publicado por <b>{game.publisher.name}</b></>}
          </p>
          <div className="tags">
            {game.genres.map((g) => (
              <Link key={g.id} href={`/search?genre=${g.slug}`} className="tag">{g.name}</Link>
            ))}
          </div>
          <p>{game.description}</p>
          <div className="stats">
            {stats.map(([label, value, sub]) => (
              <div key={label} className="stat">
                <span className="stat-label">{label}</span>
                <span className="stat-value">{value}</span>
                {sub && <span className="stat-sub">{sub}</span>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {game.viewer ? (
        <GameActions slug={game.slug} entry={game.viewer.entry} favorite={game.viewer.favorite} />
      ) : (
        <p className="card"><Link href="/login">Entra</Link> para puntuarlo, marcarlo o reseñarlo.</p>
      )}

      <h2>Reseñas</h2>
      {game.viewer && <ReviewForm slug={game.slug} initial={game.viewer.review} />}
      {reviews.length === 0 && <p className="muted">Nadie lo ha reseñado todavía.</p>}
      <ul className="reviews">
        {reviews.map((r) => (
          <li key={r.id} className={`review${r.user.trueGamer ? " review-tg" : ""}`}>
            <Link href={`/u/${r.user.username}`} className="review-author">
              <Avatar user={r.user} size={36} />
              <UserName user={r.user} />
              {r.rating != null && <span className="rating">★ {r.rating / 2}</span>}
            </Link>
            {r.spoilers ? (
              <details><summary>Contiene spoilers</summary><p>{r.body}</p></details>
            ) : (
              <p>{r.body}</p>
            )}
            <LikeButton reviewId={r.id} liked={r.likedByViewer} count={r.likeCount} disabled={!viewer || viewer.id === r.userId} />
          </li>
        ))}
      </ul>
    </article>
  );
}
