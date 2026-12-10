import Link from "next/link";

export default function NotFound() {
  return (
    <div className="narrow">
      <h1>No encontrado</h1>
      <p className="muted">Lo que buscas no existe. <Link href="/">Volver al inicio</Link></p>
    </div>
  );
}
