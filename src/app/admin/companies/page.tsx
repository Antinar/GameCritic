import { prisma } from "@/lib/db";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Pagination } from "@/components/Pagination";
import { deleteCompany, renameCompany } from "../actions";

const PAGE_SIZE = 50;

export default async function AdminCompanies({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { q = "", page: p } = await searchParams;
  const page = Math.max(1, Number(p) || 1);
  const where = q ? { name: { contains: q.trim(), mode: "insensitive" as const } } : {};
  const [companies, total] = await Promise.all([
    prisma.company.findMany({
      where,
      orderBy: { name: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { _count: { select: { developed: true, published: true } } },
    }),
    prisma.company.count({ where }),
  ]);
  return (
    <>
      <h1>Compañías <span className="muted small">({total})</span></h1>
      <p className="muted small">Se crean solas al escribirlas en un juego. Solo se pueden borrar si no tienen juegos.</p>
      <form className="row admin-filter">
        <input name="q" defaultValue={q} placeholder="Buscar compañía…" />
        <button className="btn btn-ghost">Buscar</button>
      </form>
      <table className="table">
        <thead><tr><th>Nombre</th><th>Desarrolla</th><th>Publica</th><th></th></tr></thead>
        <tbody>
          {companies.map((c) => (
            <tr key={c.id}>
              <td>
                <form action={renameCompany} className="inline-edit">
                  <input type="hidden" name="id" value={c.id} />
                  <input name="name" defaultValue={c.name} required maxLength={120} />
                  <button className="btn btn-ghost btn-small">Renombrar</button>
                </form>
              </td>
              <td>{c._count.developed}</td>
              <td>{c._count.published}</td>
              <td>
                {c._count.developed + c._count.published === 0 && (
                  <form action={deleteCompany}>
                    <input type="hidden" name="id" value={c.id} />
                    <ConfirmButton message={`¿Borrar "${c.name}"?`}>Borrar</ConfirmButton>
                  </form>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={page} pageSize={PAGE_SIZE} total={total} basePath="/admin/companies" params={{ q }} />
    </>
  );
}
