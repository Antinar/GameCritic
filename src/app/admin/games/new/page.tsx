import Link from "next/link";
import { GameForm } from "../GameForm";
import { formOptions } from "../data";

export default async function NewGame() {
  const options = await formOptions();
  return (
    <>
      <p><Link href="/admin/games" className="muted">← Juegos</Link></p>
      <h1>Añadir juego</h1>
      <GameForm {...options} />
    </>
  );
}
