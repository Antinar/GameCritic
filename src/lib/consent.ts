/**
 * Consentimiento de cookies (RGPD / LSSI, guía de cookies de la AEPD).
 *
 * - `gc_session` (sesión) es técnica: no necesita consentimiento.
 * - `gc_consent` guarda la elección del visitante. También es técnica.
 * - `gc_vid` es la cookie de analítica: solo se crea si `gc_consent` vale "all".
 *
 * Este fichero lo usan el navegador y el servidor, así que no importa nada de Node.
 */

export const CONSENT_COOKIE = "gc_consent";
export const VISITOR_COOKIE = "gc_vid";

/** "all" = acepta analíticas; "necessary" = solo las imprescindibles. */
export type ConsentChoice = "all" | "necessary";

/** La elección se vuelve a pedir pasado un año. */
export const CONSENT_MAX_AGE_DAYS = 365;
/** La cookie de analítica dura como mucho 13 meses. */
export const VISITOR_MAX_AGE_DAYS = 395;

export function parseConsent(value: string | undefined | null): ConsentChoice | null {
  return value === "all" || value === "necessary" ? value : null;
}

/** Evento del navegador para volver a abrir el aviso de cookies (enlace del pie). */
export const OPEN_COOKIE_SETTINGS_EVENT = "gc:cookie-settings";
