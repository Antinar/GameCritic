import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { Avatar } from "@/components/Avatar";
import { LogoutButton } from "@/components/LogoutButton";
import { UserName } from "@/components/UserName";
import "./globals.css";

export const metadata: Metadata = {
  title: "GameCritic",
  description: "Puntúa, reseña y habla de videojuegos",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="es">
      <body>
        <header className="topbar">
          <div className="container topbar-inner">
            <Link href="/" className="logo">
              Game<span>Critic</span>
            </Link>
            <form action="/search" className="search">
              <input name="q" placeholder="Buscar juegos o usuarios…" aria-label="Buscar" />
            </form>
            <nav className="nav">
              {user ? (
                <>
                  {user.role === "ADMIN" && <Link href="/admin" className="btn btn-ghost">Admin</Link>}
                  {!user.trueGamer && <Link href="/true-gamer" className="btn btn-gold-ghost">TRUE GAMER</Link>}
                  <Link href={`/u/${user.username}`} className="nav-user">
                    <Avatar user={user} size={28} />
                    <UserName user={user} as="span" />
                  </Link>
                  <LogoutButton />
                </>
              ) : (
                <>
                  <Link href="/login" className="btn btn-ghost">Entrar</Link>
                  <Link href="/register" className="btn btn-primary">Crear cuenta</Link>
                </>
              )}
            </nav>
          </div>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
