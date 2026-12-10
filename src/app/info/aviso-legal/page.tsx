import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Aviso legal y condiciones · GameCritic" };

export default function LegalPage() {
  return (
    <>
      <h1>Aviso legal y condiciones de uso</h1>
      <p className="muted small">Última actualización: {SITE.legalUpdated}</p>

      <h2>1. Titular de la web</h2>
      <p>En cumplimiento del artículo 10 de la Ley 34/2002 (LSSI):</p>
      <ul>
        <li>Titular: {SITE.owner}</li>
        <li>NIF: {SITE.taxId}</li>
        <li>Domicilio: {SITE.address}</li>
        <li>Email: <a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
      </ul>

      <h2>2. Objeto</h2>
      <p>
        GameCritic es una comunidad para puntuar, reseñar y comentar videojuegos, llevar la lista de los que juegas, has
        terminado o tienes pendientes, y seguir a otros jugadores. Usar la web implica aceptar estas condiciones.
      </p>

      <h2>3. Tu cuenta</h2>
      <ul>
        <li>Necesitas tener al menos {SITE.minAge} años y dar datos verdaderos al registrarte.</li>
        <li>Eres responsable de guardar tu contraseña y de lo que se haga desde tu cuenta.</li>
        <li>Puedes pedir que borremos tu cuenta cuando quieras (ver la <Link href="/info/privacidad">política de privacidad</Link>).</li>
      </ul>

      <h2>4. Normas de la comunidad</h2>
      <p>Al escribir reseñas o usar tu perfil te comprometes a no publicar:</p>
      <ul>
        <li>Insultos, acoso, amenazas ni contenido que discrimine por cualquier motivo.</li>
        <li>Contenido ilegal, sexual explícito o violento fuera de lo que exige hablar del propio juego.</li>
        <li>Spam, publicidad o enlaces engañosos.</li>
        <li>Datos personales de otras personas o contenido que infrinja derechos de autor.</li>
        <li>Spoilers sin marcar la casilla de spoilers.</li>
      </ul>
      <p>
        Podemos retirar contenido que incumpla estas normas y suspender o borrar las cuentas que lo hagan de forma grave o
        repetida. Si ves algo que no debería estar, avísanos en <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>

      <h2>5. Contenido que publicas</h2>
      <p>
        Lo que escribes sigue siendo tuyo. Al publicarlo nos das permiso, gratis y mientras lo mantengas publicado, para
        mostrarlo en GameCritic. Las opiniones de las reseñas son de quien las escribe, no de GameCritic.
      </p>

      <h2>6. Suscripción TRUE GAMER</h2>
      <p>
        TRUE GAMER es una suscripción mensual opcional que se renueva sola hasta que la canceles desde{" "}
        <Link href="/true-gamer">su página</Link>. Al cancelarla sigue activa hasta el final del periodo pagado y no se
        vuelve a cobrar. Como es un contenido digital que empieza a disfrutarse al momento, al suscribirte aceptas que se
        active enseguida y que, por ello, pierdes el derecho de desistimiento de 14 días (art. 103.m de la Ley General para
        la Defensa de los Consumidores y Usuarios).
      </p>

      <h2>7. Propiedad intelectual</h2>
      <p>
        El diseño, el código y la marca GameCritic son de su titular. Los nombres, logotipos y portadas de los videojuegos
        pertenecen a sus respectivos propietarios y se muestran solo para identificarlos.
      </p>

      <h2>8. Responsabilidad</h2>
      <p>
        Intentamos que la web funcione siempre y que la información sea correcta, pero no podemos garantizarlo. No
        respondemos de las opiniones publicadas por los usuarios ni del contenido de las webs externas a las que se enlace.
      </p>

      <h2>9. Ley aplicable</h2>
      <p>
        Estas condiciones se rigen por la ley española. Si eres consumidor, para cualquier conflicto serán competentes los
        juzgados de tu domicilio.
      </p>
    </>
  );
}
