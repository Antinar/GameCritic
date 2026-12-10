// Suscripción TRUE GAMER.
// - Con STRIPE_SECRET_KEY: pago real (en modo test) con Stripe Checkout + webhook.
// - Sin ella: pago simulado dentro de la app, para que cualquiera que clone el repo lo pruebe.
import Stripe from "stripe";
import { headers } from "next/headers";
import { prisma } from "./db";

export const TRUE_GAMER_PRICE_CENTS = Number(process.env.TRUE_GAMER_PRICE_CENTS) || 299;
export const TRUE_GAMER_PRICE = (TRUE_GAMER_PRICE_CENTS / 100).toLocaleString("es-ES", { style: "currency", currency: "EUR" });

export const stripeEnabled = () => Boolean(process.env.STRIPE_SECRET_KEY);

let client: Stripe | null = null;
/** Cliente de Stripe, creado al usarse (así `next build` funciona sin claves). */
export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("Falta STRIPE_SECRET_KEY");
  client ??= new Stripe(process.env.STRIPE_SECRET_KEY);
  return client;
}

/** URL pública de la app, para las redirecciones de Stripe. */
export async function appUrl() {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

// Estados de Stripe con los que la suscripción da las ventajas (past_due: el cobro
// ha fallado y Stripe lo está reintentando; mientras tanto no se le quitan).
const ACTIVE: Stripe.Subscription.Status[] = ["active", "trialing", "past_due"];

/** Activa la suscripción (pago simulado o regalo del admin). */
export async function activateTrueGamer(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { trueGamerSince: true, trueGamer: true } });
  if (!user) return;
  await prisma.user.update({
    where: { id: userId },
    data: { trueGamer: true, trueGamerCancelAt: null, trueGamerSince: user.trueGamer ? user.trueGamerSince : new Date() },
  });
}

export async function deactivateTrueGamer(userId: string) {
  await prisma.user.update({
    where: { id: userId },
    data: { trueGamer: false, trueGamerSince: null, trueGamerCancelAt: null, stripeSubscriptionId: null },
  });
}

/**
 * Copia en el usuario el estado de una suscripción de Stripe. Se llama desde el
 * webhook y al volver de Checkout (por si en local no está el webhook configurado).
 */
export async function syncStripeSubscription(sub: Stripe.Subscription, userIdHint?: string | null) {
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const userId = userIdHint ?? sub.metadata?.userId;
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { stripeSubscriptionId: sub.id },
        { stripeCustomerId: customerId },
        ...(userId ? [{ id: userId }] : []),
      ],
    },
    select: { id: true, trueGamer: true, trueGamerSince: true, stripeSubscriptionId: true },
  });
  if (!user) return null;

  // Una suscripción vieja que se cancela no debe quitarle la nueva.
  if (user.stripeSubscriptionId && user.stripeSubscriptionId !== sub.id && !ACTIVE.includes(sub.status)) return user.id;

  const active = ACTIVE.includes(sub.status);
  await prisma.user.update({
    where: { id: user.id },
    data: active
      ? {
          trueGamer: true,
          trueGamerSince: user.trueGamer && user.trueGamerSince ? user.trueGamerSince : new Date(sub.start_date * 1000),
          trueGamerCancelAt: sub.cancel_at ? new Date(sub.cancel_at * 1000) : null,
          stripeCustomerId: customerId,
          stripeSubscriptionId: sub.id,
        }
      : { trueGamer: false, trueGamerSince: null, trueGamerCancelAt: null, stripeCustomerId: customerId, stripeSubscriptionId: null },
  });
  return user.id;
}
