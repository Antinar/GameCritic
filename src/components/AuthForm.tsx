"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "./api";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const body = Object.fromEntries(new FormData(e.currentTarget));
      await api(`/api/auth/${mode}`, "POST", body);
      router.push("/");
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form card" onSubmit={onSubmit}>
      {mode === "register" ? (
        <>
          <div className="row">
            <label>Nombre<input name="firstName" required /></label>
            <label>Apellidos<input name="lastName" required /></label>
          </div>
          <label>Fecha de nacimiento<input name="birthDate" type="date" required /></label>
          <label>Usuario<input name="username" required pattern="[A-Za-z0-9_]{3,20}" /></label>
          <label>Email<input name="email" type="email" required /></label>
          <label>Contraseña<input name="password" type="password" minLength={8} required /></label>
          <p className="muted small" style={{ margin: 0 }}>
            Al crear la cuenta aceptas las <Link href="/info/aviso-legal">condiciones de uso</Link> y confirmas que has leído
            la <Link href="/info/privacidad">política de privacidad</Link>. Tienes que tener al menos 14 años.
          </p>
        </>
      ) : (
        <>
          <label>Usuario o email<input name="login" required /></label>
          <label>Contraseña<input name="password" type="password" required /></label>
        </>
      )}
      {err && <p className="error">{err}</p>}
      <button className="btn btn-primary" disabled={busy}>
        {mode === "login" ? "Entrar" : "Crear cuenta"}
      </button>
    </form>
  );
}
