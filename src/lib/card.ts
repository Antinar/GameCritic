// Validación de la tarjeta del pago simulado (cuando no hay claves de Stripe).
// Imita las tarjetas de prueba de Stripe para que el flujo se pruebe igual.

export const TEST_CARD_OK = "4242424242424242";
export const TEST_CARD_DECLINED = "4000000000000002";

export const cleanCardNumber = (n: string) => n.replace(/[\s-]/g, "");

/** Algoritmo de Luhn: detecta números de tarjeta mal escritos. */
export function luhn(number: string) {
  if (!/^\d{12,19}$/.test(number)) return false;
  let sum = 0;
  for (let i = 0; i < number.length; i++) {
    let d = Number(number[number.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

/** "MM/AA" sin caducar (la tarjeta vale hasta el último día de ese mes). */
export function validExpiry(expiry: string, now = new Date()) {
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(expiry.trim());
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  return new Date(year, month, 1) > now;
}

export type CardResult = { ok: true } | { ok: false; field: "number" | "expiry" | "cvc"; error: string };

export function checkTestCard(input: { number: string; expiry: string; cvc: string }, now = new Date()): CardResult {
  const number = cleanCardNumber(input.number);
  if (!luhn(number)) return { ok: false, field: "number", error: "El número de tarjeta no es válido" };
  if (!validExpiry(input.expiry, now)) return { ok: false, field: "expiry", error: "Fecha de caducidad no válida o pasada (MM/AA)" };
  if (!/^\d{3,4}$/.test(input.cvc.trim())) return { ok: false, field: "cvc", error: "El CVC son 3 o 4 cifras" };
  if (number === TEST_CARD_DECLINED) return { ok: false, field: "number", error: "Tarjeta rechazada por el banco" };
  if (number !== TEST_CARD_OK) return { ok: false, field: "number", error: "En modo simulado solo se acepta la tarjeta de prueba 4242 4242 4242 4242" };
  return { ok: true };
}
