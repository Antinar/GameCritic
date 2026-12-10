"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { checkTestCard } from "@/lib/card";
import { prisma } from "@/lib/db";
import {
  activateTrueGamer,
  appUrl,
  deactivateTrueGamer,
  stripe,
  stripeEnabled,
  syncStripeSubscription,
  TRUE_GAMER_PRICE_CENTS,
} from "@/lib/true-gamer";

async function requireLogin() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

const str = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
};

/** Botón "Suscribirme": manda a Stripe Checkout o al pago simulado. */
export async function startCheckout() {
  const me = await requireLogin();
  if (me.trueGamer) redirect("/true-gamer");
  if (!stripeEnabled()) redirect("/true-gamer/pago");

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: me.id },
    select: { id: true, email: true, username: true, stripeCustomerId: true },
  });
  const s = stripe();
  let customer = user.stripeCustomerId;
  if (!customer) {
    customer = (await s.customers.create({ email: user.email, name: user.username, metadata: { userId: user.id } })).id;
    await prisma.user.update({ where: { id: user.id }, data: { stripeCustomerId: customer } });
  }

  const base = await appUrl();
  const session = await s.checkout.sessions.create({
    mode: "subscription",
    customer,
    client_reference_id: user.id,
    line_items: [
      process.env.STRIPE_PRICE_ID
        ? { price: process.env.STRIPE_PRICE_ID, quantity: 1 }
        : {
            quantity: 1,
            price_data: {
              currency: "eur",
              unit_amount: TRUE_GAMER_PRICE_CENTS,
              recurring: { interval: "month" },
              product_data: { name: "GameCritic TRUE GAMER", description: "Tus reseñas, las primeras y tu nombre en dorado." },
            },
          },
    ],
    subscription_data: { metadata: { userId: user.id } },
    success_url: `${base}/true-gamer?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/true-gamer?cancelado=1`,
  });
  if (!session.url) throw new Error("Stripe no ha devuelto la URL de pago");
  redirect(session.url);
}

export type PayState = { error?: string; field?: "number" | "expiry" | "cvc"; values?: Record<string, string> } | undefined;

/** Pago simulado: solo existe cuando no hay claves de Stripe. */
export async function simulatedPay(_prev: PayState, fd: FormData): Promise<PayState> {
  const me = await requireLogin();
  if (stripeEnabled()) redirect("/true-gamer");
  const values = { name: str(fd, "name"), number: str(fd, "number"), expiry: str(fd, "expiry"), cvc: str(fd, "cvc") };
  const result = checkTestCard(values);
  // Devolvemos lo escrito para que el formulario no se vacíe al fallar.
  if (!result.ok) return { error: result.error, field: result.field, values };
  await activateTrueGamer(me.id);
  revalidatePath("/", "layout");
  redirect("/true-gamer?ok=1");
}

/** Cancelar. Con Stripe sigue activa hasta el final del mes ya pagado. */
export async function cancelSubscription() {
  const me = await requireLogin();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: me.id }, select: { stripeSubscriptionId: true } });
  if (user.stripeSubscriptionId && stripeEnabled()) {
    const sub = await stripe().subscriptions.update(user.stripeSubscriptionId, { cancel_at_period_end: true });
    await syncStripeSubscription(sub, me.id);
  } else {
    await deactivateTrueGamer(me.id);
  }
  revalidatePath("/", "layout");
  redirect("/true-gamer");
}

/** Deshacer una cancelación programada (solo Stripe). */
export async function resumeSubscription() {
  const me = await requireLogin();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: me.id }, select: { stripeSubscriptionId: true } });
  if (user.stripeSubscriptionId && stripeEnabled()) {
    const sub = await stripe().subscriptions.update(user.stripeSubscriptionId, { cancel_at_period_end: false });
    await syncStripeSubscription(sub, me.id);
  }
  revalidatePath("/", "layout");
  redirect("/true-gamer");
}
