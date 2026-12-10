import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { stripeEnabled, TRUE_GAMER_PRICE } from "@/lib/true-gamer";
import { PayForm } from "./PayForm";

export const dynamic = "force-dynamic";

// Pasarela simulada: solo cuando no hay claves de Stripe configuradas.
export default async function SimulatedPayment() {
  const viewer = await getCurrentUser();
  if (!viewer) redirect("/login");
  if (stripeEnabled() || viewer.trueGamer) redirect("/true-gamer");
  return (
    <section className="tg-page">
      <h1>Pago de la suscripción</h1>
      <p className="card tg-warn">
        <b>Modo de pruebas.</b> No hay claves de Stripe configuradas, así que este pago es simulado y no se cobra nada.
        Usa la tarjeta <code>4242 4242 4242 4242</code>, cualquier fecha futura y cualquier CVC
        (<code>4000 0000 0000 0002</code> simula una tarjeta rechazada).
      </p>
      <p>GameCritic TRUE GAMER · <b>{TRUE_GAMER_PRICE}/mes</b></p>
      <PayForm price={TRUE_GAMER_PRICE} />
    </section>
  );
}
