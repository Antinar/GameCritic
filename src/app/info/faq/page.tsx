import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { TRUE_GAMER_PRICE } from "@/lib/true-gamer";

export const metadata: Metadata = { title: "Preguntas frecuentes · GameCritic" };

export default function FaqPage() {
  const faqs: [string, React.ReactNode][] = [
    ["¿Es gratis?", <>Sí. Registrarte, puntuar, reseñar y seguir a otros jugadores es gratis. TRUE GAMER es opcional.</>],
    [
      "¿Cómo funcionan las notas?",
      <>Puntúas de 0,5 a 5 estrellas, de media en media. La nota media de cada juego se calcula con las notas de todos los usuarios y se actualiza al momento.</>,
    ],
    [
      "¿Qué significan los estados de un juego?",
      <><strong>Pendiente</strong>: lo quieres jugar. <strong>Jugando</strong>: lo tienes empezado. <strong>Terminado</strong>: te lo has pasado (puedes indicar las horas y si tienes el platino). <strong>Abandonado</strong>: lo dejaste a medias. Con esto se calculan el % de jugadores que terminan o abandonan cada juego.</>,
    ],
    ["¿Puedo escribir más de una reseña de un juego?", <>No, hay una por juego, pero puedes editarla o borrarla cuando quieras.</>],
    [
      "¿Qué es TRUE GAMER?",
      <>Una suscripción de {TRUE_GAMER_PRICE} al mes: tus reseñas salen primero y tu nombre aparece en dorado. Se cancela cuando quieras desde <Link href="/true-gamer">su página</Link>.</>,
    ],
    ["¿Quién ve mi perfil?", <>Tu perfil, tus notas, reseñas, listas y favoritos son públicos. Tu email y tu fecha de nacimiento no se muestran nunca.</>],
    [
      "¿Qué cookies usáis?",
      <>Las imprescindibles para la sesión y, solo si las aceptas, una de analítica propia. Lo tienes todo en la <Link href="/info/cookies">política de cookies</Link>.</>,
    ],
    [
      "¿Cómo borro mi cuenta o descargo mis datos?",
      <>Escríbenos a <a href={`mailto:${SITE.email}`}>{SITE.email}</a> desde el email de tu cuenta y lo hacemos en menos de un mes. Más detalles en la <Link href="/info/privacidad">política de privacidad</Link>.</>,
    ],
    ["Falta un juego, ¿podéis añadirlo?", <>Claro, escríbenos con el título y lo añadimos al catálogo.</>],
  ];
  return (
    <>
      <h1>Preguntas frecuentes</h1>
      <div className="faq">
        {faqs.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </>
  );
}
