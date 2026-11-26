"use client";

/** Pequeño helper para llamar a la API desde componentes de cliente. */
export async function api<T = unknown>(url: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body instanceof FormData || body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fields = data.fields ? Object.values(data.fields).flat().join(" · ") : "";
    throw new Error([data.error ?? "Algo ha fallado", fields].filter(Boolean).join(": "));
  }
  return data as T;
}
