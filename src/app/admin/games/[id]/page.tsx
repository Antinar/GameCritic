import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ConfirmButton } from "@/components/ConfirmButton";
import { deleteGame } from "../../actions";
import { GameForm } from "../GameForm";
import { formOptions } from "../data";

export default async function EditGame({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [game, options] = await Promise.all([
    prisma.game.findUnique({
      where: { id },
      include: { developer: true, publisher: true, genres: { select: { genreId: true } } },
    }),
    formOptions(),
  ]);
  if (!game) notFound();

  return (
    <>
      <p><Link href="/admin/games" className="muted">← Juegos</Link></p>
      <div className="admin-head">
        <h1>Editar: {game.title}</h1>
        <Link href={`/games/${game.slug}`} className="btn btn-ghost btn-small">Ver ficha pública</Link>
      </div>
      <GameForm
        {...options}
        game={{
          id: game.id,
          title: game.title,
          description: game.description,
          releaseDate: game.releaseDate?.toISOString().slice(0, 10) ?? "",
          developer: game.developer?.name ?? "",
          publisher: game.publisher?.name ?? "",
          coverUrl: game.coverUrl,
          genreIds: game.genres.map((g) => g.genreId),
        }}
      />
      <form action={deleteGame} className="danger-zone">
        <input type="hidden" name="id" value={game.id} />
        <p className="muted small">
          Borrar el juego elimina también sus {game.playerCount + game.backlogCount} fichas de usuarios, reseñas y favoritos.
        </p>
        <ConfirmButton message={`¿Borrar "${game.title}" y toda su actividad? No se puede deshacer.`}>Borrar juego</ConfirmButton>
      </form>
    </>
  );
}
