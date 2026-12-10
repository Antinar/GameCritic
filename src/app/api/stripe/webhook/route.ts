import type Stripe from "stripe";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { error, json } from "@/lib/http";
import { stripe, stripeEnabled, syncStripeSubscription } from "@/lib/true-gamer";

// POST /api/stripe/webhook: Stripe avisa aquí de pagos, renovaciones y cancelaciones.
// En local: stripe listen --forward-to localhost:3000/api/stripe/webhook
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripeEnabled() || !secret) return error("Webhook de Stripe no configurado", 404);

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await req.text(), req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return error("Firma no válida", 400);
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      if (session.mode === "subscription" && session.subscription && session.client_reference_id) {
        const subId = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
        const customer = typeof session.customer === "string" ? session.customer : session.customer?.id;
        if (customer) {
          await prisma.user.updateMany({ where: { id: session.client_reference_id, stripeCustomerId: null }, data: { stripeCustomerId: customer } });
        }
        await syncStripeSubscription(await stripe().subscriptions.retrieve(subId), session.client_reference_id);
      }
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await syncStripeSubscription(event.data.object);
      break;
  }
  revalidatePath("/", "layout");
  return json({ received: true });
}
