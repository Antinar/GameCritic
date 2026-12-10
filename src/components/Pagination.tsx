import Link from "next/link";

/** Enlaces Anterior / Siguiente conservando el resto de parámetros de la URL. */
export function Pagination({ page, pageSize, total, params, basePath }: {
  page: number;
  pageSize: number;
  total: number;
  params: Record<string, string | undefined>;
  basePath: string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  const href = (p: number) =>
    `${basePath}?${new URLSearchParams(Object.entries({ ...params, page: String(p) }).filter(([, v]) => v) as [string, string][])}`;
  return (
    <nav className="pagination">
      {page > 1 ? <Link className="btn btn-ghost btn-small" href={href(page - 1)}>← Anterior</Link> : <span />}
      <span className="muted small">Página {page} de {pages}</span>
      {page < pages ? <Link className="btn btn-ghost btn-small" href={href(page + 1)}>Siguiente →</Link> : <span />}
    </nav>
  );
}
