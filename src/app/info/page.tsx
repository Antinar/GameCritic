import type { Metadata } from "next";
import Link from "next/link";
import { CookieSettingsLink } from "@/components/CookieConsent";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Información · GameCritic" };

const PAGES = [
  ["/info/sobre-nosotros", "Sobre nosotros", "Qué es GameCritic y quién está detrás."],
  ["/info/faq", "Preguntas frecuentes", "Notas, estados, reseñas, TRUE GAMER y tu cuenta."],
  ["/info/privacidad", "Política de privacidad", "Qué datos tuyos guardamos, para qué y tus derechos."],
  ["/info/cookies", "Política de cookies", "Qué cookies usamos y cómo cambiar tu elección."],
  ["/info/aviso-legal", "Aviso legal y condiciones", "Normas de uso, contenido de los usuarios y responsabilidad."],
] as const;

export default function InfoHome() {
  return (
    <>
      <h1>Información</h1>
      <p>Todo lo que necesitas saber sobre GameCritic, cómo funciona y qué hacemos con tus datos.</p>
      <div className="info-cards">
        {PAGES.map(([href, title, text]) => (
          <Link key={href} href={href} className="info-card">
            <strong>{title}</strong>
            <span>{text}</span>
          </Link>
        ))}
      </div>
      <h2>Contacto</h2>
      <p>
        Para cualquier duda, sugerencia o para ejercer tus derechos sobre tus datos, escríbenos a{" "}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>
      <p>
        ¿Quieres cambiar las cookies que aceptaste? <CookieSettingsLink />.
      </p>
    </>
  );
}
