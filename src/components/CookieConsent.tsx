"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CONSENT_COOKIE, CONSENT_MAX_AGE_DAYS, OPEN_COOKIE_SETTINGS_EVENT, type ConsentChoice } from "@/lib/consent";

function saveChoice(choice: ConsentChoice) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${choice}; Max-Age=${CONSENT_MAX_AGE_DAYS * 86400}; Path=/; SameSite=Lax${secure}`;
}

/**
 * Aviso de cookies + contador de visitas.
 * Hasta que el visitante no pulsa "Aceptar" no se crea la cookie de analítica ni se
 * registra nada. Rechazar es tan fácil como aceptar, y la elección se cambia desde
 * "Configurar cookies" en el pie de página.
 */
export function CookieConsent({ initial }: { initial: ConsentChoice | null }) {
  const [consent, setConsent] = useState<ConsentChoice | null>(initial);
  const [open, setOpen] = useState(initial === null);
  const [details, setDetails] = useState(false);
  const [analytics, setAnalytics] = useState(initial === "all");

  useEffect(() => {
    const show = () => {
      setAnalytics(consent === "all");
      setDetails(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, show);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, show);
  }, [consent]);

  const choose = (choice: ConsentChoice) => {
    saveChoice(choice);
    // Si retira el consentimiento, borramos sus visitas y la cookie de analítica.
    if (consent === "all" && choice === "necessary") fetch("/api/analytics", { method: "DELETE" }).catch(() => {});
    setConsent(choice);
    setAnalytics(choice === "all");
    setOpen(false);
    setDetails(false);
  };

  return (
    <>
      {consent === "all" && <PageViewTracker />}
      {open && (
        <div className="cookie-banner" role="dialog" aria-live="polite" aria-label="Aviso de cookies">
          <div className="cookie-text">
            <strong>Cookies en GameCritic</strong>
            <p>
              Usamos cookies imprescindibles para que puedas iniciar sesión y, si nos dejas, una cookie de analítica
              propia para saber qué páginas se visitan y mejorar la web. No compartimos esos datos con nadie.{" "}
              <Link href="/info/cookies">Política de cookies</Link>
            </p>
            {details && (
              <div className="cookie-options">
                <label className="inline">
                  <input type="checkbox" checked disabled /> Imprescindibles <span className="muted small">(siempre activas: sesión y tu elección de cookies)</span>
                </label>
                <label className="inline">
                  <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} /> Analíticas{" "}
                  <span className="muted small">(páginas visitadas, dispositivo y navegador)</span>
                </label>
              </div>
            )}
          </div>
          <div className="cookie-buttons">
            {details ? (
              <button className="btn btn-primary" onClick={() => choose(analytics ? "all" : "necessary")}>Guardar elección</button>
            ) : (
              <button className="btn btn-ghost" onClick={() => setDetails(true)}>Configurar</button>
            )}
            <button className="btn btn-ghost" onClick={() => choose("necessary")}>Rechazar</button>
            <button className="btn btn-ghost" onClick={() => choose("all")}>Aceptar</button>
          </div>
        </div>
      )}
    </>
  );
}

/** Manda una visita al servidor cada vez que cambia la página. */
function PageViewTracker() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const first = useRef(true);

  useEffect(() => {
    const page = pathname + (search ? `?${search}` : "");
    // La web de procedencia solo tiene sentido en la primera página que se abre.
    const referrer = first.current ? document.referrer || null : null;
    first.current = false;
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page, referrer }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname, search]);

  return null;
}

/** Enlace del pie para volver a abrir el aviso y cambiar la elección. */
export function CookieSettingsLink() {
  return (
    <button type="button" className="link-button" onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))}>
      Configurar cookies
    </button>
  );
}
