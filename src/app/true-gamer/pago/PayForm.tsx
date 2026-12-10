"use client";

import { useActionState } from "react";
import { simulatedPay, type PayState } from "../actions";

export function PayForm({ price }: { price: string }) {
  const [state, action, pending] = useActionState<PayState, FormData>(simulatedPay, undefined);
  const err = (f: NonNullable<PayState>["field"]) => (state?.field === f ? <span className="error small">{state?.error}</span> : null);
  const v = state?.values ?? {};
  return (
    <form action={action} className="form card tg-pay">
      <label>Titular<input name="name" defaultValue={v.name} autoComplete="cc-name" required /></label>
      <label>Número de tarjeta
        <input name="number" defaultValue={v.number} inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" required />
        {err("number")}
      </label>
      <div className="row">
        <label>Caducidad<input name="expiry" defaultValue={v.expiry} placeholder="MM/AA" autoComplete="cc-exp" required />{err("expiry")}</label>
        <label>CVC<input name="cvc" defaultValue={v.cvc} inputMode="numeric" autoComplete="cc-csc" placeholder="123" required />{err("cvc")}</label>
      </div>
      {state?.error && !state.field && <p className="error">{state.error}</p>}
      <button className="btn btn-gold" disabled={pending}>{pending ? "Procesando…" : `Pagar ${price}`}</button>
    </form>
  );
}
