import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export default function RegisterPage() {
  return (
    <div className="narrow">
      <h1>Crear cuenta</h1>
      <AuthForm mode="register" />
      <p className="muted">¿Ya tienes cuenta? <Link href="/login">Entra</Link></p>
    </div>
  );
}
