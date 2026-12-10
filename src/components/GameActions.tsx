"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "./api";

type Entry = { status: string; rating: number | null; hoursToComplete: number | null; platinum: boolean } | null;

const STATUS = [
  ["BACKLOG", "Pendiente"],
  ["PLAYING", "Jugando"],
  ["COMPLETED", "Terminado"],
  ["ABANDONED", "Abandonado"],
] as const;

/** Panel del usuario en la ficha del juego: estado, nota, horas, platino y favorito. */
export function GameActions({ slug, entry, favorite }: { slug: string; entry: Entry; favorite: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState(entry?.status ?? "");
  const [rating, setRating] = useState(entry?.rating ?? 0);
  const [hours, setHours] = useState(entry?.hoursToComplete?.toString() ?? "");
  const [platinum, setPlatinum] = useState(entry?.platinum ?? false);
  const [fav, setFav] = useState(favorite);
  const [msg, setMsg] = useState<string | null>(null);

  async function save(next: Partial<{ status: string; rating: number; hours: string; platinum: boolean }> = {}) {
    const s = next.status ?? status;
    if (!s) return;
    const r = next.rating ?? rating;
    const h = next.hours ?? hours;
    const p = next.platinum ?? platinum;
    try {
      await api(`/api/games/${slug}/library`, "PUT", {
        status: s,
        rating: r || null,
        hoursToComplete: s === "COMPLETED" && h ? Number(h) : null,
        platinum: s === "BACKLOG" ? false : p,
      });
      setMsg("Guardado");
      router.refresh();
    } catch (e) {
      setMsg((e as Error).message);
    }
  }

  async function remove() {
    await api(`/api/games/${slug}/library`, "DELETE");
    setStatus("");
    setRating(0);
    setHours("");
    setPlatinum(false);
    router.refresh();
  }

  async function toggleFav() {
    const res = await api<{ favorite: boolean }>(`/api/games/${slug}/favorite`, fav ? "DELETE" : "POST");
    setFav(res.favorite);
    router.refresh();
  }

  return (
    <div className="card actions">
      <div className="status-buttons">
        {STATUS.map(([value, label]) => (
          <button
            key={value}
            className={`btn ${status === value ? "btn-primary" : "btn-ghost"}`}
            onClick={() => {
              setStatus(value);
              save({ status: value });
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="stars" aria-label="Tu nota">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((v) => (
          <button
            key={v}
            className={`star ${v % 2 ? "half-left" : "half-right"} ${v <= rating ? "on" : ""}`}
            title={`${v / 2} estrellas`}
            disabled={!status}
            onClick={() => {
              const nv = v === rating ? 0 : v;
              setRating(nv);
              save({ rating: nv });
            }}
          />
        ))}
        <span className="muted">{rating ? `${rating / 2} ★` : status ? "Sin nota" : "Marca un estado para puntuar"}</span>
      </div>

      {status === "COMPLETED" && (
        <label className="inline">
          Horas para pasártelo
          <input type="number" min={1} value={hours} onChange={(e) => setHours(e.target.value)} onBlur={() => save()} />
        </label>
      )}
      {status && status !== "BACKLOG" && (
        <label className="inline">
          <input
            type="checkbox"
            checked={platinum}
            onChange={(e) => {
              setPlatinum(e.target.checked);
              save({ platinum: e.target.checked });
            }}
          />
          Tengo el platino / 100 %
        </label>
      )}

      <div className="row">
        <button className={`btn ${fav ? "btn-fav" : "btn-ghost"}`} onClick={toggleFav}>
          {fav ? "♥ En favoritos" : "♡ Añadir a favoritos"}
        </button>
        {status && (
          <button className="btn btn-ghost" onClick={remove}>
            Quitar de mi lista
          </button>
        )}
      </div>
      {msg && <p className="muted small">{msg}</p>}
    </div>
  );
}
