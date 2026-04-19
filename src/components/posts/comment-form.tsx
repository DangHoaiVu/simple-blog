"use client";

import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useEffect, useState, useTransition } from "react";

type CommentFormProps = {
  postId: string;
};

export function CommentForm({ postId }: CommentFormProps) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const supabase = createClient();
    let isMounted = true;

    void (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (isMounted) {
        setUserId(user?.id ?? null);
        setAuthLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!userId) {
      setErrorMessage("Bạn cần đăng nhập để bình luận.");
      return;
    }

    startTransition(() => {
      void (async () => {
        const supabase = createClient();
        const { error } = await supabase.from("comments").insert({
          post_id: postId,
          author_id: userId,
          content,
        });

        if (error) {
          setErrorMessage(error.message);
          return;
        }

        setContent("");
        router.refresh();
      })();
    });
  };

  return (
    <div className="space-y-4">
      {!authLoading && !userId ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          Bạn cần đăng nhập để gửi bình luận.{" "}
          <Link href="/login" className="font-medium underline">
            Đăng nhập ngay
          </Link>
          .
        </div>
      ) : null}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label htmlFor="comment-content" className="text-sm font-medium text-card-foreground">
            Nội dung bình luận
          </label>
          <textarea
            id="comment-content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={4}
            required
            disabled={authLoading || isPending || !userId}
            className="w-full rounded-3xl border border-border bg-white px-4 py-3 text-sm leading-7 text-card-foreground outline-none transition focus:border-primary disabled:bg-stone-100"
            placeholder={
              authLoading ? "Đang kiểm tra phiên đăng nhập..." : "Viết bình luận của bạn"
            }
          />
        </div>

        {errorMessage ? (
          <div className="rounded-2xl border border-danger/20 bg-red-50 px-4 py-3 text-sm text-danger">
            {errorMessage}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={authLoading || isPending || !userId}
          className="inline-flex items-center rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {authLoading ? "Đang tải..." : isPending ? "Đang gửi bình luận..." : "Gửi bình luận"}
        </button>
      </form>
    </div>
  );
}
