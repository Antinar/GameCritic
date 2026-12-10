import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Sobre nosotros · GameCritic" };

export default function AboutPage() {
  return (
    <>
      <h1>Sobre nosotros</h1>
      <p>
        GameCritic nació de una idea sencilla: tener un sitio donde apuntar los juegos que juegas, los que terminas y los
        que dejas a medias, darles nota y leer lo que opinan otros jugadores. Como un diario de videojuegos, pero en
        comunidad.
      </p>
      <h2>Qué puedes hacer</h2>
      <ul>
        <li>Puntuar juegos de media en media estrella y escribir reseñas (marcando los spoilers).</li>
        <li>Llevar tu lista: pendientes, jugando, terminados y abandonados, con las horas que te ha llevado y si sacaste el platino.</li>
        <li>Guardar tus favoritos y seguir a otros jugadores para descubrir juegos nuevos.</li>
        <li>Ver estadísticas de cada juego calculadas con lo que hace la comunidad: nota media, horas medias, cuánta gente lo termina o lo abandona.</li>
      </ul>
      <h2>Cómo nos financiamos</h2>
      <p>
        GameCritic es gratis. Quien quiera apoyar el proyecto puede suscribirse a <Link href="/true-gamer">TRUE GAMER</Link>,
        que destaca tus reseñas y pone tu nombre en dorado. No vendemos tus datos ni mostramos publicidad.
      </p>
      <h2>Quiénes somos</h2>
      <p>
        Somos un pequeño equipo de aficionados a los videojuegos y al desarrollo web. GameCritic es, además, nuestro
        proyecto de estudio, así que seguimos añadiendo cosas: si tienes ideas o encuentras algún fallo, escríbenos a{" "}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>
    </>
  );
}
