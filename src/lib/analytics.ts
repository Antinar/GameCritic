/**
 * Utilidades de las analíticas propias. Todo se guarda en nuestra base de datos
 * (tabla PageView): no se envía nada a terceros, no se guarda la IP y del user agent
 * solo nos quedamos con el tipo de dispositivo, el navegador y el sistema operativo.
 */

/** Días que se guardan las visitas (13 meses). */
export const RETENTION_DAYS = 395;

export type DeviceInfo = { device: "desktop" | "mobile" | "tablet"; browser: string; os: string };

const BOT_RE = /bot|crawl|spider|slurp|preview|headless|lighthouse|curl|wget|python|axios|node-fetch/i;

export const isBot = (ua: string) => !ua || BOT_RE.test(ua);

export function parseUserAgent(ua: string): DeviceInfo {
  const tablet = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua));
  const mobile = !tablet && /Mobi|iPhone|iPod|Android|Windows Phone/i.test(ua);

  let os = "Otro";
  if (/Windows/i.test(ua)) os = "Windows";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/CrOS/i.test(ua)) os = "ChromeOS";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  // El orden importa: Edge, Opera y Samsung dicen también "Chrome", y Chrome dice "Safari".
  let browser = "Otro";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/SamsungBrowser/i.test(ua)) browser = "Samsung";
  else if (/Firefox|FxiOS/i.test(ua)) browser = "Firefox";
  else if (/Chrome|CriOS/i.test(ua)) browser = "Chrome";
  else if (/Safari/i.test(ua)) browser = "Safari";

  return { device: tablet ? "tablet" : mobile ? "mobile" : "desktop", browser, os };
}

/**
 * Limpia la URL que manda el navegador: solo la ruta (sin parámetros, salvo la
 * búsqueda en /search). Devuelve null si no es una ruta que queramos contar.
 */
export function cleanPage(raw: string): { path: string; query: string | null } | null {
  let url: URL;
  try {
    url = new URL(raw, "http://x");
  } catch {
    return null;
  }
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path.length > 300) return null;
  // No contamos el panel de admin, la API ni ficheros.
  if (/^\/(admin|api|uploads|_next)(\/|$)/.test(path) || /\.[a-z0-9]{2,5}$/i.test(path)) return null;
  const q = path === "/search" ? url.searchParams.get("q")?.trim().toLowerCase().slice(0, 100) || null : null;
  return { path, query: q };
}

/** Dominio de la web de procedencia, solo si es otra web. */
export function referrerHost(referrer: string | null | undefined, ownHost: string | null): string | null {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "").toLowerCase();
    const own = ownHost?.split(":")[0].replace(/^www\./, "").toLowerCase();
    if (!host || host === own) return null;
    return host.slice(0, 200);
  } catch {
    return null;
  }
}

/** Idioma principal del navegador ("es", "en"...). */
export function primaryLanguage(acceptLanguage: string | null): string | null {
  const m = acceptLanguage?.match(/^\s*([a-z]{2})/i);
  return m ? m[1].toLowerCase() : null;
}
