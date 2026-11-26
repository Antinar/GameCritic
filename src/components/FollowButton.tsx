"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "./api";

export function FollowButton({ username, following }: { username: string; following: boolean }) {
  const router = useRouter();
  const [on, setOn] = useState(following);
  return (
    <button
      className={`btn ${on ? "btn-ghost" : "btn-primary"}`}
      onClick={async () => {
        const res = await api<{ following: boolean }>(`/api/users/${username}/follow`, on ? "DELETE" : "POST");
        setOn(res.following);
        router.refresh();
      }}
    >
      {on ? "Siguiendo" : "Seguir"}
    </button>
  );
}
