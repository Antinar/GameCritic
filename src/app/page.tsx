import { searchGames } from "@/lib/queries";
import { GameGrid } from "@/components/GameCard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [popular, topRated] = await Promise.all([
    searchGames({ sort: "popular" }),
    searchGames({ sort: "rating" }),
  ]);
  return (
    <>
      <section className="hero">
        <h1>Lleva la cuenta de lo que juegas.</h1>
        <p className="muted">Puntúa, reseña, guarda tus pendientes y descubre qué juegan tus amigos.</p>
      </section>
      <h2>Populares</h2>
      <GameGrid games={popular.games.slice(0, 12)} />
      <h2>Mejor valorados</h2>
      <GameGrid games={topRated.games.filter((g) => g.ratingAvg != null).slice(0, 12)} />
    </>
  );
}
