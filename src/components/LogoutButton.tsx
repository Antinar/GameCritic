"use client";

import { useRouter } from "next/navigation";
import { api } from "./api";

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      className="btn btn-ghost"
      onClick={async () => {
        await api("/api/auth/logout", "POST");
        router.push("/");
        router.refresh();
      }}
    >
      Salir
    </button>
  );
}
