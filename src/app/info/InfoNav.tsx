"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/info", "Información"],
  ["/info/sobre-nosotros", "Sobre nosotros"],
  ["/info/faq", "Preguntas frecuentes"],
  ["/info/privacidad", "Política de privacidad"],
  ["/info/cookies", "Política de cookies"],
  ["/info/aviso-legal", "Aviso legal y condiciones"],
] as const;

export function InfoNav() {
  const pathname = usePathname();
  return (
    <nav className="info-nav">
      {LINKS.map(([href, label]) => (
        <Link key={href} href={href} className={pathname === href ? "active" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
