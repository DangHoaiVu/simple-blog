"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type LikeButtonProps = {
  postId: string;
  initialCount: number;
  initialLiked: boolean;
};

export function LikeButton({
  postId,
  initialCount,
  initialLiked,
}: LikeButtonProps) {
  const router = useRouter();
  const [count, setCount] = useState(initialCount);
  const [isLiked, setIsLiked] = useState(initialLiked);
  const [isPending, startTransition] = useTransition();

  const handleToggleLike = () => {
    startTransition(() => {
      void (async () => {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.push("/login");
          return;
        }

        if (isLiked) {
          const { error } = await supabase
            .from("likes")
            .delete()
            .eq("post_id", postId)
            .eq("user_id", user.id);

          if (error) {
            return;
          }

          setIsLiked(false);
          setCount((currentCount) => Math.max(0, currentCount - 1));
          return;
        }

        const { error } = await supabase.from("likes").insert({
          post_id: postId,
          user_id: user.id,
        });

        if (error) {
          return;
        }

        setIsLiked(true);
        setCount((currentCount) => currentCount + 1);
      })();
    });
  };

  return (
    <button
      type="button"
      onClick={handleToggleLike}
      disabled={isPending}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-70 ${
        isLiked
          ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
          : "border-border bg-white text-muted hover:border-primary hover:text-primary"
      }`}
    >
      <span aria-hidden="true">❤️</span>
      <span>{count}</span>
      <span>{isPending ? "Đang xử lý..." : "Yêu thích"}</span>
    </button>
  );
}
