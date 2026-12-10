import type { Metadata } from "next";
import Link from "next/link";
import { CookieSettingsLink } from "@/components/CookieConsent";
import { CONSENT_COOKIE, CONSENT_MAX_AGE_DAYS, VISITOR_COOKIE, VISITOR_MAX_AGE_DAYS } from "@/lib/consent";
import { SESSION_COOKIE } from "@/lib/auth";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Política de cookies · GameCritic" };

export default function CookiesPage() {
  return (
    <>
      <h1>Política de cookies</h1>
      <p className="muted small">Última actualización: {SITE.legalUpdated}</p>
      <p>
        Una cookie es un pequeño archivo que la web guarda en tu navegador para recordar algo, como que has iniciado
        sesión. Esta política explica qué cookies usa GameCritic, conforme al artículo 22.2 de la Ley 34/2002 de Servicios
        de la Sociedad de la Información (LSSI) y a la guía sobre el uso de cookies de la AEPD.
      </p>

      <h2>Cambiar tu elección</h2>
      <p>
        Puedes aceptar o rechazar las cookies de analítica cuando quieras: <CookieSettingsLink />. Si las rechazas después
        de haberlas aceptado, borramos la cookie y las visitas que habíamos guardado de tu navegador. También puedes
        borrar las cookies desde la configuración de tu navegador.
      </p>

      <h2>Cookies que usamos</h2>
      <p>Todas son <strong>propias</strong>: las crea GameCritic y no compartimos su información con terceros.</p>
      <table className="table">
        <thead>
          <tr><th>Cookie</th><th>Tipo</th><th>Para qué sirve</th><th>Duración</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code>{SESSION_COOKIE}</code></td>
            <td>Técnica (imprescindible)</td>
            <td>Mantiene tu sesión iniciada. Solo existe si inicias sesión.</td>
            <td>30 días o hasta que cierres sesión</td>
          </tr>
          <tr>
            <td><code>{CONSENT_COOKIE}</code></td>
            <td>Técnica (imprescindible)</td>
            <td>Recuerda si has aceptado o rechazado las cookies de analítica, para no preguntarte en cada visita.</td>
            <td>{Math.round(CONSENT_MAX_AGE_DAYS / 30)} meses</td>
          </tr>
          <tr>
            <td><code>{VISITOR_COOKIE}</code></td>
            <td>Analítica (necesita tu consentimiento)</td>
            <td>
              Identificador aleatorio que nos permite contar visitantes únicos y saber qué páginas se visitan, desde qué
              tipo de dispositivo y navegador. Solo se crea si aceptas.
            </td>
            <td>{Math.round(VISITOR_MAX_AGE_DAYS / 30)} meses desde tu última visita</td>
          </tr>
        </tbody>
      </table>
      <p>
        Las cookies técnicas no necesitan tu consentimiento porque sin ellas la web no puede funcionar. Las de analítica
        no se instalan hasta que pulsas «Aceptar», y rechazarlas no te impide usar GameCritic con normalidad.
      </p>

      <h2>Pago de TRUE GAMER</h2>
      <p>
        Si te suscribes a TRUE GAMER con pago real, saldrás a la página de pago de Stripe, que usa sus propias cookies para
        procesar el pago y prevenir el fraude. Puedes consultarlas en su{" "}
        <a href="https://stripe.com/es/cookies-policy/legal" target="_blank" rel="noreferrer">política de cookies</a>.
      </p>

      <h2>Más información</h2>
      <p>
        Lo que hacemos con los datos que se recogen está en la <Link href="/info/privacidad">política de privacidad</Link>.
        Para cualquier duda, escríbenos a <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>
    </>
  );
}
