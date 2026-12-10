"use client";

import { useState } from "react";
import { api } from "./api";

export function LikeButton({ reviewId, liked, count, disabled }: { reviewId: string; liked: boolean; count: number; disabled?: boolean }) {
  const [state, setState] = useState({ liked, count });
  return (
    <button
      className={`btn btn-small ${state.liked ? "btn-fav" : "btn-ghost"}`}
      disabled={disabled}
      onClick={async () => {
        const res = await api<{ liked: boolean; likeCount: number }>(
          `/api/reviews/${reviewId}/like`,
          state.liked ? "DELETE" : "POST",
        );
        setState({ liked: res.liked, count: res.likeCount });
      }}
    >
      {state.liked ? "♥" : "♡"} {state.count}
    </button>
  );
}
