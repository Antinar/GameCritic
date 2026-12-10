import Link from "next/link";
import { Cover } from "./Cover";

type Props = { game: { slug: string; title: string; coverUrl: string | null; ratingAvg: number | null } };

export function GameCard({ game }: Props) {
  return (
    <Link href={`/games/${game.slug}`} className="game-card" title={game.title}>
      <Cover title={game.title} url={game.coverUrl} />
      <div className="game-card-meta">
        <span className="game-card-title">{game.title}</span>
        {game.ratingAvg != null && <span className="rating">★ {(game.ratingAvg / 2).toFixed(1)}</span>}
      </div>
    </Link>
  );
}

export function GameGrid({ games }: { games: Props["game"][] }) {
  if (!games.length) return <p className="muted">No hay juegos todavía.</p>;
  return (
    <div className="game-grid">
      {games.map((g) => (
        <GameCard key={g.slug} game={g} />
      ))}
    </div>
  );
}
