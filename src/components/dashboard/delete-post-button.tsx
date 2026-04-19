"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type DeletePostButtonProps = {
  postId: string;
};

export function DeletePostButton({ postId }: DeletePostButtonProps) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    const confirmed = window.confirm("Bạn có chắc chắn muốn xóa bài viết này không?");

    if (!confirmed) {
      return;
    }

    setErrorMessage(null);

    startTransition(() => {
      void (async () => {
        const supabase = createClient();
        const { error } = await supabase.from("posts").delete().eq("id", postId);

        if (error) {
          setErrorMessage(error.message);
          return;
        }

        router.refresh();
      })();
    });
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        className="inline-flex items-center rounded-full border border-danger/20 bg-red-50 px-4 py-2 text-sm font-medium text-danger transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Đang xóa..." : "Xóa"}
      </button>

      {errorMessage ? <p className="text-xs text-danger">{errorMessage}</p> : null}
    </div>
  );
}
