"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "./api";

export function AvatarUpload() {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  return (
    <label className="btn btn-ghost btn-small upload">
      Cambiar foto
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const fd = new FormData();
          fd.append("avatar", file);
          try {
            await api("/api/me/avatar", "POST", fd);
            setErr(null);
            router.refresh();
          } catch (e) {
            setErr((e as Error).message);
          }
        }}
      />
      {err && <span className="error small"> {err}</span>}
    </label>
  );
}
