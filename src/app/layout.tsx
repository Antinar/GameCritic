import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { Avatar } from "@/components/Avatar";
import { LogoutButton } from "@/components/LogoutButton";
import { UserName } from "@/components/UserName";
import { CookieConsent, CookieSettingsLink } from "@/components/CookieConsent";
import { CONSENT_COOKIE, parseConsent } from "@/lib/consent";
import "./globals.css";

export const metadata: Metadata = {
  title: "GameCritic",
  description: "Puntúa, reseña y habla de videojuegos",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const consent = parseConsent((await cookies()).get(CONSENT_COOKIE)?.value);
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
        <footer className="footer">
          <div className="container footer-inner">
            <span className="muted">© {new Date().getFullYear()} GameCritic</span>
            <nav className="footer-links">
              <Link href="/info">Información</Link>
              <Link href="/info/sobre-nosotros">Sobre nosotros</Link>
              <Link href="/info/faq">Preguntas frecuentes</Link>
              <Link href="/info/privacidad">Privacidad</Link>
              <Link href="/info/cookies">Cookies</Link>
              <Link href="/info/aviso-legal">Aviso legal</Link>
              <CookieSettingsLink />
            </nav>
          </div>
        </footer>
        <Suspense fallback={null}>
          <CookieConsent initial={consent} />
        </Suspense>
      </body>
    </html>
  );
}
