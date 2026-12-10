import type { Metadata } from "next";
import Link from "next/link";
import { RETENTION_DAYS } from "@/lib/analytics";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Política de privacidad · GameCritic" };

export default function PrivacyPage() {
  const mail = <a href={`mailto:${SITE.email}`}>{SITE.email}</a>;
  return (
    <>
      <h1>Política de privacidad</h1>
      <p className="muted small">Última actualización: {SITE.legalUpdated}</p>
      <p>
        En GameCritic nos tomamos en serio tus datos. Aquí te contamos qué datos tratamos, para qué, durante cuánto tiempo
        y qué derechos tienes, conforme al Reglamento General de Protección de Datos (RGPD, Reglamento UE 2016/679) y a la
        Ley Orgánica 3/2018 de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD).
      </p>

      <h2>1. Responsable del tratamiento</h2>
      <ul>
        <li>Responsable: {SITE.owner}</li>
        <li>NIF: {SITE.taxId}</li>
        <li>Domicilio: {SITE.address}</li>
        <li>Contacto: {mail}</li>
      </ul>

      <h2>2. Qué datos tratamos y para qué</h2>
      <table className="table">
        <thead>
          <tr><th>Datos</th><th>Para qué</th><th>Base legal</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>Nombre, apellidos, nombre de usuario, email, fecha de nacimiento y contraseña (la guardamos cifrada, nunca en claro)</td>
            <td>Crear y gestionar tu cuenta, iniciar sesión y comprobar la edad mínima</td>
            <td>Ejecución del contrato (art. 6.1.b RGPD): las condiciones de uso que aceptas al registrarte</td>
          </tr>
          <tr>
            <td>Foto de perfil, biografía, notas, estados de juego, horas, favoritos, reseñas, likes y a quién sigues</td>
            <td>Mostrar tu perfil y tu actividad en la comunidad. <strong>Esta información es pública</strong>: cualquiera puede verla en tu perfil y en las fichas de los juegos (tu email y tu fecha de nacimiento no se muestran nunca)</td>
            <td>Ejecución del contrato (art. 6.1.b RGPD)</td>
          </tr>
          <tr>
            <td>Suscripción TRUE GAMER: fecha de alta y de baja e identificadores de cliente y suscripción del proveedor de pagos</td>
            <td>Gestionar la suscripción y sus ventajas. Los datos de la tarjeta los trata directamente el proveedor de pagos; nosotros no los vemos ni los guardamos</td>
            <td>Ejecución del contrato (art. 6.1.b) y obligaciones legales fiscales (art. 6.1.c)</td>
          </tr>
          <tr>
            <td>Cookie de sesión y registro de sesiones iniciadas</td>
            <td>Mantener tu sesión abierta y proteger tu cuenta</td>
            <td>Ejecución del contrato e interés legítimo en la seguridad (art. 6.1.b y 6.1.f)</td>
          </tr>
          <tr>
            <td>
              Analíticas, <strong>solo si las aceptas</strong>: identificador aleatorio de navegador, páginas visitadas y fecha,
              búsquedas hechas en el buscador, web de procedencia (solo el dominio), tipo de dispositivo, navegador, sistema
              operativo, idioma y, si has iniciado sesión, tu usuario
            </td>
            <td>Saber qué páginas y juegos interesan más, cómo se usa la web y mejorarla</td>
            <td>Tu consentimiento (art. 6.1.a RGPD y art. 22.2 de la LSSI), que puedes retirar cuando quieras</td>
          </tr>
          <tr>
            <td>Lo que nos escribas por email</td>
            <td>Responder a tus consultas y solicitudes</td>
            <td>Tu consentimiento y, si ejerces tus derechos, una obligación legal</td>
          </tr>
        </tbody>
      </table>
      <p>
        Para las analíticas <strong>no guardamos tu dirección IP</strong> ni el identificador completo de tu navegador, y no
        usamos herramientas de terceros como Google Analytics: los datos se quedan en nuestra propia base de datos. No
        tomamos decisiones automatizadas ni hacemos perfiles con efectos sobre ti.
      </p>

      <h2>3. Cuánto tiempo los guardamos</h2>
      <ul>
        <li>Datos de la cuenta y tu actividad: mientras tengas la cuenta. Si la borras, se eliminan tus datos, reseñas, notas y favoritos.</li>
        <li>Analíticas: {Math.round(RETENTION_DAYS / 30)} meses desde la visita; después se borran solas. Si retiras el consentimiento, borramos en ese momento las visitas asociadas a tu navegador. Si borras tu cuenta, las visitas que queden dejan de estar ligadas a tu usuario.</li>
        <li>Datos de la suscripción: mientras esté activa y, después, el tiempo que exija la normativa fiscal y mercantil.</li>
        <li>Sesiones: 30 días o hasta que cierres sesión.</li>
      </ul>

      <h2>4. Con quién los compartimos</h2>
      <p>No vendemos ni cedemos tus datos a terceros. Solo acceden a ellos, cuando hace falta para prestar el servicio:</p>
      <ul>
        <li>El proveedor de alojamiento de la web y de la base de datos, como encargado del tratamiento.</li>
        <li>
          <a href="https://stripe.com/es/privacy" target="_blank" rel="noreferrer">Stripe</a>, si te suscribes a TRUE GAMER, para
          procesar el pago. Stripe puede transferir datos fuera del Espacio Económico Europeo con las garantías del RGPD
          (Marco de Privacidad de Datos UE-EE. UU. y cláusulas contractuales tipo).
        </li>
        <li>Las autoridades, cuando lo exija la ley.</li>
      </ul>

      <h2>5. Tus derechos</h2>
      <p>
        Puedes pedirnos en cualquier momento <strong>acceder</strong> a tus datos, <strong>rectificarlos</strong>,{" "}
        <strong>suprimirlos</strong> (incluido borrar tu cuenta), <strong>oponerte</strong> a su tratamiento,{" "}
        <strong>limitarlo</strong>, recibirlos en un formato portable (<strong>portabilidad</strong>) y{" "}
        <strong>retirar tu consentimiento</strong>, sin que eso afecte a lo tratado antes. Escríbenos a {mail} desde el
        email de tu cuenta indicando qué derecho quieres ejercer; te responderemos en el plazo máximo de un mes.
      </p>
      <p>
        Puedes editar tu perfil desde tu propia página y cambiar las cookies desde{" "}
        <Link href="/info/cookies">la política de cookies</Link> o el enlace «Configurar cookies» del pie de página.
      </p>
      <p>
        Si crees que no hemos tratado bien tus datos, puedes reclamar ante la Agencia Española de Protección de Datos (
        <a href="https://www.aepd.es" target="_blank" rel="noreferrer">www.aepd.es</a>).
      </p>

      <h2>6. Menores de edad</h2>
      <p>
        Para registrarte necesitas tener al menos {SITE.minAge} años, la edad a partir de la cual la ley española permite
        consentir el tratamiento de tus datos. Si descubrimos una cuenta de alguien más joven, la borraremos.
      </p>

      <h2>7. Seguridad</h2>
      <p>
        Las contraseñas se guardan cifradas con bcrypt, la sesión viaja en una cookie que no es accesible desde JavaScript
        y el acceso a la base de datos está restringido. Aun así, ningún sistema es infalible: si detectamos una brecha de
        seguridad que te afecte, te avisaremos y lo comunicaremos a la AEPD como manda la ley.
      </p>

      <h2>8. Cambios en esta política</h2>
      <p>
        Si cambiamos esta política lo indicaremos aquí con su nueva fecha y, si el cambio es importante, te avisaremos.
      </p>
    </>
  );
}
