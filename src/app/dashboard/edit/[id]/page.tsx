import { PostForm } from "@/components/dashboard/post-form";
import { createClient } from "@/lib/supabase/server";
import type { Post } from "@/types/database";
import { notFound, redirect } from "next/navigation";

type EditPostPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?message=Vui%20l%C3%B2ng%20%C4%91%C4%83ng%20nh%E1%BA%ADp%20%C4%91%E1%BB%83%20ti%E1%BA%BFp%20t%E1%BB%A5c.");
  }

  const { data, error } = await supabase
    .from("posts")
    .select("id, author_id, title, slug, cover_image, excerpt, content, status, created_at, updated_at, published_at")
    .eq("id", id)
    .eq("author_id", user.id)
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] border border-border/70 bg-card/95 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
        <h1 className="text-3xl font-semibold tracking-tight text-card-foreground">Chỉnh sửa bài viết</h1>
        <p className="mt-2 text-sm text-muted">
          Bạn chỉ có thể chỉnh sửa bài viết do chính mình tạo ra.
        </p>
        <div className="mt-8">
          <PostForm post={data as Post} />
        </div>
      </div>
    </section>
  );
}
