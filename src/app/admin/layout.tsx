import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="admin">
      <nav className="admin-nav">
        <span className="admin-title">Administración</span>
        <Link href="/admin">Resumen</Link>
        <Link href="/admin/games">Juegos</Link>
        <Link href="/admin/genres">Géneros</Link>
        <Link href="/admin/companies">Compañías</Link>
        <Link href="/admin/users">Usuarios</Link>
        <Link href="/admin/analytics">Analíticas</Link>
      </nav>
      <div className="admin-body">{children}</div>
    </div>
  );
}
