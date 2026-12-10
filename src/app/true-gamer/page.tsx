import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { stripe, stripeEnabled, syncStripeSubscription, TRUE_GAMER_PRICE } from "@/lib/true-gamer";
import { UserName } from "@/components/UserName";
import { cancelSubscription, resumeSubscription, startCheckout } from "./actions";

export const dynamic = "force-dynamic";

type SP = Promise<{ session_id?: string; cancelado?: string; ok?: string }>;

export default async function TrueGamerPage({ searchParams }: { searchParams: SP }) {
  const { session_id, cancelado, ok } = await searchParams;
  let viewer = await getCurrentUser();

  // Vuelta de Stripe Checkout: confirmamos el pago aquí mismo, así funciona aunque
  // en local no esté escuchando el webhook.
  let justPaid = Boolean(ok);
  if (viewer && session_id && stripeEnabled()) {
    const session = await stripe().checkout.sessions.retrieve(session_id, { expand: ["subscription"] }).catch(() => null);
    if (session?.client_reference_id === viewer.id && session.status === "complete" && session.subscription && typeof session.subscription !== "string") {
      await syncStripeSubscription(session.subscription, viewer.id);
      viewer = await getCurrentUser();
      justPaid = true;
    }
  }

  const sub = viewer
    ? await prisma.user.findUnique({
        where: { id: viewer.id },
        select: { trueGamer: true, trueGamerSince: true, trueGamerCancelAt: true, stripeSubscriptionId: true },
      })
    : null;
  const date = (d: Date) => d.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });

  return (
    <section className="tg-page">
      <h1><span className="tg-name">TRUE GAMER</span></h1>
      <p className="muted">Suscripción mensual por {TRUE_GAMER_PRICE}. Cancela cuando quieras.</p>

      <ul className="tg-perks card">
        <li><b>Tus reseñas, las primeras</b> en la página de cada juego.</li>
        <li><b>Tu nombre en dorado</b> con el subtítulo TRUE GAMER en reseñas, perfil y búsquedas.</li>
        <li>Apoyas que GameCritic siga creciendo.</li>
      </ul>

      {viewer && (
        <p className="tg-preview">Así se te verá: <UserName user={{ username: viewer.username, trueGamer: true }} /></p>
      )}

      {justPaid && sub?.trueGamer && <p className="card tg-ok">¡Pago completado! Ya eres TRUE GAMER.</p>}
      {cancelado && <p className="card">Pago cancelado. No se te ha cobrado nada.</p>}

      {!viewer ? (
        <p className="card"><Link href="/login">Entra</Link> o <Link href="/register">crea una cuenta</Link> para suscribirte.</p>
      ) : sub?.trueGamer ? (
        <div className="card">
          <p>
            Eres TRUE GAMER{sub.trueGamerSince && <> desde el {date(sub.trueGamerSince)}</>}.
            {!sub.stripeSubscriptionId && !stripeEnabled() && <span className="muted"> (pago simulado)</span>}
          </p>
          {sub.trueGamerCancelAt ? (
            <>
              <p>Has cancelado la suscripción: seguirá activa hasta el <b>{date(sub.trueGamerCancelAt)}</b>.</p>
              <form action={resumeSubscription}><button className="btn btn-gold">Seguir suscrito</button></form>
            </>
          ) : sub.stripeSubscriptionId || !stripeEnabled() ? (
            <form action={cancelSubscription}><button className="btn btn-ghost">Cancelar suscripción</button></form>
          ) : (
            <p className="muted small">Te la ha regalado un administrador.</p>
          )}
        </div>
      ) : (
        <form action={startCheckout} className="card">
          <button className="btn btn-gold">Suscribirme por {TRUE_GAMER_PRICE}/mes</button>
          <p className="muted small">
            {stripeEnabled()
              ? "Pago seguro con Stripe (modo de pruebas: usa la tarjeta 4242 4242 4242 4242)."
              : "Modo de pruebas sin Stripe: el pago es simulado y no se cobra nada."}
          </p>
        </form>
      )}
    </section>
  );
}
