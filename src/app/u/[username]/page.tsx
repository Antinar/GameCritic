import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getProfile } from "@/lib/queries";
import { Avatar } from "@/components/Avatar";
import { AvatarUpload } from "@/components/AvatarUpload";
import { FollowButton } from "@/components/FollowButton";
import { GameGrid } from "@/components/GameCard";
import { UserName } from "@/components/UserName";

const STATUS_LABEL: Record<string, string> = { PLAYING: "Jugando", COMPLETED: "Terminado", ABANDONED: "Abandonado" };

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const viewer = await getCurrentUser();
  const p = await getProfile((await params).username, viewer?.id);
  if (!p) notFound();

  return (
    <>
      <section className="profile-head">
        <Avatar user={p} size={96} />
        <div>
          <UserName user={p} as="h1" />
          <p className="muted">{p.firstName} {p.lastName} · {p.age} años</p>
          {p.bio && <p>{p.bio}</p>}
          <p className="counts">
            <b>{p.playedCount}</b> jugados · <b>{p.backlogCount}</b> pendientes · <b>{p._count.reviews}</b> reseñas · <b>{p._count.followers}</b> seguidores · <b>{p._count.following}</b> siguiendo
          </p>
          {p.isMe ? <AvatarUpload /> : viewer && <FollowButton username={p.username} following={p.isFollowing} />}
        </div>
      </section>

      <h2>Favoritos</h2>
      <GameGrid games={p.favorites} />

      <h2>Pendientes</h2>
      <GameGrid games={p.backlog} />

      <h2>Jugados</h2>
      {p.played.length === 0 ? (
        <p className="muted">Todavía nada.</p>
      ) : (
        <table className="table">
          <thead><tr><th>Juego</th><th>Estado</th><th>Nota</th><th>Horas</th><th>Platino</th></tr></thead>
          <tbody>
            {p.played.map((e) => (
              <tr key={e.game.id}>
                <td><Link href={`/games/${e.game.slug}`}>{e.game.title}</Link></td>
                <td>{STATUS_LABEL[e.status]}</td>
                <td>{e.rating != null ? `★ ${e.rating / 2}` : "—"}</td>
                <td>{e.hoursToComplete ?? "—"}</td>
                <td>{e.platinum ? "🏆" : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Últimas reseñas</h2>
      {p.reviews.length === 0 && <p className="muted">Sin reseñas.</p>}
      <ul className="reviews">
        {p.reviews.map((r) => (
          <li key={r.id} className="review">
            <Link href={`/games/${r.game.slug}`}><b>{r.game.title}</b></Link>
            <p>{r.spoilers ? "⚠️ Contiene spoilers" : r.body}</p>
            <span className="muted small">♥ {r.likeCount}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
