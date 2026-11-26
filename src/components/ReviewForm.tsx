"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "./api";

export function ReviewForm({ slug, initial }: { slug: string; initial?: { body: string; spoilers: boolean } | null }) {
  const router = useRouter();
  const [body, setBody] = useState(initial?.body ?? "");
  const [spoilers, setSpoilers] = useState(initial?.spoilers ?? false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api(`/api/games/${slug}/reviews`, "PUT", { body, spoilers });
      setErr(null);
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  return (
    <form className="form card" onSubmit={submit}>
      <label>
        {initial ? "Edita tu reseña" : "Escribe una reseña"}
        <textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)} maxLength={5000} required />
      </label>
      <label className="inline">
        <input type="checkbox" checked={spoilers} onChange={(e) => setSpoilers(e.target.checked)} />
        Contiene spoilers
      </label>
      {err && <p className="error">{err}</p>}
      <button className="btn btn-primary">{initial ? "Guardar cambios" : "Publicar"}</button>
    </form>
  );
}
