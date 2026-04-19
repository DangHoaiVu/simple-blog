"use client";

import { ImageUpload } from "@/components/dashboard/image-upload";
import { createClient } from "@/lib/supabase/client";
import type { Post, PostStatus } from "@/types/database";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useState, useTransition } from "react";

type PostFormProps = {
  post?: Post;
};

export function PostForm({ post }: PostFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [coverImage, setCoverImage] = useState(post?.cover_image ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [status, setStatus] = useState<PostStatus>(post?.status ?? "draft");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isEditing = Boolean(post);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    startTransition(() => {
      void (async () => {
        const supabase = createClient();
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          setErrorMessage(userError?.message ?? "Phiên đăng nhập không hợp lệ.");
          return;
        }

        const publishedAt =
          status === "published"
            ? post?.published_at ?? new Date().toISOString()
            : null;

        const postData = {
          title,
          excerpt: excerpt || null,
          cover_image: coverImage || null,
          content,
          status,
          published_at: publishedAt,
        };

        if (isEditing && post) {
          const { error } = await supabase
            .from("posts")
            .update(postData)
            .eq("id", post.id)
            .eq("author_id", user.id);

          if (error) {
            setErrorMessage(error.message);
            return;
          }
        } else {
          const { error } = await supabase.from("posts").insert({
            author_id: user.id,
            ...postData,
          });

          if (error) {
            setErrorMessage(error.message);
            return;
          }
        }

        router.replace("/dashboard");
        router.refresh();
      })();
    });
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <label htmlFor="title" className="text-sm font-medium text-card-foreground">
          Tiêu đề
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          disabled={isPending}
          className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-card-foreground outline-none transition focus:border-primary"
          placeholder="Nhập tiêu đề bài viết"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="excerpt" className="text-sm font-medium text-card-foreground">
          Mô tả ngắn
        </label>
        <textarea
          id="excerpt"
          value={excerpt}
          onChange={(event) => setExcerpt(event.target.value)}
          rows={3}
          disabled={isPending}
          className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-card-foreground outline-none transition focus:border-primary"
          placeholder="Tóm tắt ngắn cho bài viết"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="cover_image" className="text-sm font-medium text-card-foreground">
          URL ảnh bìa
        </label>
        <input
          id="cover_image"
          type="url"
          value={coverImage}
          onChange={(event) => setCoverImage(event.target.value)}
          disabled={isPending}
          className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-card-foreground outline-none transition focus:border-primary"
          placeholder="https://..."
        />
      </div>

      <ImageUpload onUpload={setCoverImage} />

      {coverImage ? (
        <div className="space-y-3 rounded-3xl border border-border/70 bg-stone-50 p-5">
          <p className="text-sm font-medium text-card-foreground">Xem trước ảnh bìa</p>
          <div
            aria-label="Ảnh bìa"
            className="h-56 w-full rounded-3xl border border-border bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url("${coverImage}")` }}
          />
        </div>
      ) : null}

      <div className="space-y-2">
        <label htmlFor="content" className="text-sm font-medium text-card-foreground">
          Nội dung
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={12}
          required
          disabled={isPending}
          className="w-full rounded-3xl border border-border bg-white px-4 py-3 text-sm leading-7 text-card-foreground outline-none transition focus:border-primary"
          placeholder="Viết nội dung bài tại đây"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="status" className="text-sm font-medium text-card-foreground">
          Trạng thái
        </label>
        <select
          id="status"
          value={status}
          onChange={(event) => setStatus(event.target.value as PostStatus)}
          disabled={isPending}
          className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-card-foreground outline-none transition focus:border-primary"
        >
          <option value="draft">draft</option>
          <option value="published">published</option>
        </select>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl border border-danger/20 bg-red-50 px-4 py-3 text-sm text-danger">
          {errorMessage}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending
            ? isEditing
              ? "Đang cập nhật..."
              : "Đang tạo bài viết..."
            : isEditing
              ? "Cập nhật bài viết"
              : "Tạo bài viết"}
        </button>

        <button
          type="button"
          onClick={() => router.back()}
          disabled={isPending}
          className="inline-flex items-center justify-center rounded-full border border-border px-5 py-3 text-sm font-medium text-card-foreground transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-70"
        >
          Quay lại
        </button>
      </div>
    </form>
  );
}
