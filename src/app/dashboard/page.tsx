import { PostList } from "@/components/dashboard/post-list";
import { createClient } from "@/lib/supabase/server";
import type { Post } from "@/types/database";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?message=Vui%20l%C3%B2ng%20%C4%91%C4%83ng%20nh%E1%BA%ADp%20%C4%91%E1%BB%83%20ti%E1%BA%BFp%20t%E1%BB%A5c.");
  }

  const { data, error } = await supabase
    .from("posts")
    .select("id, author_id, title, slug, excerpt, content, status, created_at, updated_at, published_at")
    .eq("author_id", user.id)
    .order("created_at", { ascending: false });

  const posts = (data ?? []) as Post[];

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] border border-border/70 bg-card/95 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-card-foreground">
              Dashboard bài viết
            </h1>
            <p className="mt-2 text-sm text-muted">
              Quản lý toàn bộ bài viết của bạn, bao gồm cả bản nháp và bài đã xuất bản.
            </p>
          </div>

          <Link
            href="/dashboard/new"
            className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
          >
            Tạo bài viết mới
          </Link>
        </div>

        <div className="mt-8">
          {error ? (
            <div className="rounded-2xl border border-danger/20 bg-red-50 px-4 py-3 text-sm text-danger">
              Không thể tải danh sách bài viết: {error.message}
            </div>
          ) : (
            <PostList posts={posts} />
          )}
        </div>
      </div>
    </section>
  );
}
