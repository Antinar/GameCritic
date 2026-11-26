import { prisma } from "@/lib/db";
import { ConfirmButton } from "@/components/ConfirmButton";
import { createGenre, deleteGenre, renameGenre } from "../actions";

export default async function AdminGenres() {
  const genres = await prisma.genre.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { games: true } } } });
  return (
    <>
      <h1>Géneros</h1>
      <form action={createGenre} className="row admin-filter">
        <input name="name" placeholder="Nuevo género" required maxLength={60} />
        <button className="btn btn-primary">Añadir</button>
      </form>
      <table className="table">
        <thead><tr><th>Nombre</th><th>Juegos</th><th></th></tr></thead>
        <tbody>
          {genres.map((g) => (
            <tr key={g.id}>
              <td>
                <form action={renameGenre} className="inline-edit">
                  <input type="hidden" name="id" value={g.id} />
                  <input name="name" defaultValue={g.name} required maxLength={60} />
                  <button className="btn btn-ghost btn-small">Renombrar</button>
                </form>
              </td>
              <td>{g._count.games}</td>
              <td>
                <form action={deleteGenre}>
                  <input type="hidden" name="id" value={g.id} />
                  <ConfirmButton message={`¿Borrar el género "${g.name}"? Se quitará de ${g._count.games} juegos.`}>Borrar</ConfirmButton>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
