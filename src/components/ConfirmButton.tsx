"use client";

/** Botón de envío que pide confirmación antes de una acción destructiva. */
export function ConfirmButton({ message, children, className = "btn btn-small btn-danger" }: { message: string; children: React.ReactNode; className?: string }) {
  return (
    <button
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
