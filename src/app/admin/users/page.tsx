import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Avatar } from "@/components/Avatar";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Pagination } from "@/components/Pagination";
import { UserName } from "@/components/UserName";
import { deleteUser, setTrueGamer, setUserRole } from "../actions";

const PAGE_SIZE = 50;

export default async function AdminUsers({ searchParams }: { searchParams: Promise<{ q?: string; page?: string; role?: string; tg?: string }> }) {
  const { q = "", page: p, role, tg } = await searchParams;
  const me = await getCurrentUser();
  const page = Math.max(1, Number(p) || 1);
  const term = q.trim();
  const where: Prisma.UserWhereInput = {
    ...(term
      ? {
          OR: [
            { username: { contains: term, mode: "insensitive" } },
            { email: { contains: term, mode: "insensitive" } },
            { firstName: { contains: term, mode: "insensitive" } },
            { lastName: { contains: term, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(role === "ADMIN" ? { role: "ADMIN" } : {}),
    ...(tg ? { trueGamer: true } : {}),
  };
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true, username: true, email: true, firstName: true, lastName: true, avatarUrl: true, role: true, createdAt: true, trueGamer: true, stripeSubscriptionId: true,
        _count: { select: { reviews: true, followers: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return (
    <>
      <h1>Usuarios <span className="muted small">({total.toLocaleString("es-ES")})</span></h1>
      <form className="row admin-filter">
        <input name="q" defaultValue={q} placeholder="Usuario, email o nombre…" />
        <label className="inline"><input type="checkbox" name="role" value="ADMIN" defaultChecked={role === "ADMIN"} /> Solo admins</label>
        <label className="inline"><input type="checkbox" name="tg" value="1" defaultChecked={!!tg} /> Solo TRUE GAMER</label>
        <button className="btn btn-ghost">Buscar</button>
      </form>
      <table className="table">
        <thead><tr><th></th><th>Usuario</th><th>Nombre</th><th>Email</th><th>Alta</th><th>Reseñas</th><th>TRUE GAMER</th><th>Rol</th><th></th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td><Avatar user={u} size={28} /></td>
              <td><Link href={`/u/${u.username}`}><UserName user={u} /></Link></td>
              <td>{u.firstName} {u.lastName}</td>
              <td className="small">{u.email}</td>
              <td className="small">{u.createdAt.toLocaleDateString("es-ES")}</td>
              <td>{u._count.reviews}</td>
              <td>
                <form action={setTrueGamer}>
                  <input type="hidden" name="id" value={u.id} />
                  <input type="hidden" name="on" value={u.trueGamer ? "0" : "1"} />
                  <button
                    className={`btn btn-small ${u.trueGamer ? "btn-gold" : "btn-ghost"}`}
                    title={u.stripeSubscriptionId ? "Paga con Stripe: quitarla aquí no cancela el cobro" : "Regalar o quitar la suscripción"}
                  >
                    {u.trueGamer ? (u.stripeSubscriptionId ? "De pago ✓" : "Activa ✓") : "Regalar"}
                  </button>
                </form>
              </td>
              <td>
                {u.id === me?.id ? (
                  <span className="tag tag-on">Admin (tú)</span>
                ) : (
                  <form action={setUserRole}>
                    <input type="hidden" name="id" value={u.id} />
                    <input type="hidden" name="role" value={u.role === "ADMIN" ? "USER" : "ADMIN"} />
                    <button className={`btn btn-small ${u.role === "ADMIN" ? "btn-primary" : "btn-ghost"}`} title="Cambiar rol">
                      {u.role === "ADMIN" ? "Admin ✓" : "Hacer admin"}
                    </button>
                  </form>
                )}
              </td>
              <td>
                {u.id !== me?.id && (
                  <form action={deleteUser}>
                    <input type="hidden" name="id" value={u.id} />
                    <ConfirmButton message={`¿Borrar a ${u.username} con todas sus reseñas y su actividad? No se puede deshacer.`}>Borrar</ConfirmButton>
                  </form>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={page} pageSize={PAGE_SIZE} total={total} basePath="/admin/users" params={{ q, role, tg }} />
    </>
  );
}
