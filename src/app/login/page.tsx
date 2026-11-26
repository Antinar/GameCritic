import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <div className="narrow">
      <h1>Entrar</h1>
      <AuthForm mode="login" />
      <p className="muted">¿No tienes cuenta? <Link href="/register">Regístrate</Link></p>
    </div>
  );
}
