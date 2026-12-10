"use client";

import { useActionState, useState } from "react";
import { Cover } from "@/components/Cover";
import { saveGame, type FormState } from "../actions";

type Props = {
  game?: {
    id: string;
    title: string;
    description: string;
    releaseDate: string;
    developer: string;
    publisher: string;
    coverUrl: string | null;
    genreIds: string[];
  };
  genres: { id: string; name: string }[];
  companies: string[];
};

export function GameForm({ game, genres, companies }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveGame, undefined);
  const [preview, setPreview] = useState<string | null>(game?.coverUrl ?? null);
  const [title, setTitle] = useState(game?.title ?? "");
  const err = (k: string) => state?.fields?.[k]?.[0];

  return (
    <form action={action} className="form card game-form">
      {game && <input type="hidden" name="id" value={game.id} />}
      <div className="game-form-cols">
        <div className="game-form-cover">
          <Cover title={title || "Portada"} url={preview} />
          <label>
            Subir portada (JPG, PNG o WebP, máx. 5 MB)
            <input
              type="file"
              name="coverFile"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setPreview(URL.createObjectURL(f));
              }}
            />
            {err("coverFile") && <span className="error small">{err("coverFile")}</span>}
          </label>
          <label>
            …o pega una URL / ruta
            <input name="coverUrl" defaultValue={game?.coverUrl ?? ""} placeholder="https://… o /covers/juego.jpg" onBlur={(e) => e.target.value && setPreview(e.target.value)} />
            {err("coverUrl") && <span className="error small">{err("coverUrl")}</span>}
          </label>
          {game?.coverUrl && (
            <label className="inline"><input type="checkbox" name="removeCover" /> Quitar la portada</label>
          )}
        </div>
        <div className="game-form-fields">
          <label>
            Título
            <input name="title" required maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)} />
            {err("title") && <span className="error small">{err("title")}</span>}
          </label>
          <label>
            Descripción
            <textarea name="description" required rows={6} defaultValue={game?.description} />
            {err("description") && <span className="error small">{err("description")}</span>}
          </label>
          <div className="row">
            <label>Fecha de salida<input type="date" name="releaseDate" defaultValue={game?.releaseDate} /></label>
            <label>Desarrolladora<input name="developer" list="companies" defaultValue={game?.developer} /></label>
            <label>Publisher<input name="publisher" list="companies" defaultValue={game?.publisher} /></label>
          </div>
          <datalist id="companies">{companies.map((c) => <option key={c} value={c} />)}</datalist>
          <fieldset className="genre-picker">
            <legend>Géneros</legend>
            {genres.map((g) => (
              <label key={g.id} className="inline">
                <input type="checkbox" name="genreIds" value={g.id} defaultChecked={game?.genreIds.includes(g.id)} /> {g.name}
              </label>
            ))}
          </fieldset>
        </div>
      </div>
      {state?.error && <p className="error">{state.error}</p>}
      <button className="btn btn-primary" disabled={pending}>{pending ? "Guardando…" : game ? "Guardar cambios" : "Crear juego"}</button>
    </form>
  );
}
