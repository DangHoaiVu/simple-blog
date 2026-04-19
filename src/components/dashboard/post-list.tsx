import { DeletePostButton } from "@/components/dashboard/delete-post-button";
import type { Post } from "@/types/database";
import Link from "next/link";

const formatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
});

type PostListProps = {
  posts: Post[];
};

export function PostList({ posts }: PostListProps) {
  if (posts.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-white/70 px-6 py-12 text-center text-sm text-muted">
        Bạn chưa có bài viết nào. Hãy tạo bài viết đầu tiên trong dashboard.
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {posts.map((post) => {
        const isPublished = post.status === "published";

        return (
          <article key={post.id} className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
                  <span
                    className={`rounded-full px-3 py-1 font-medium ${
                      isPublished
                        ? "bg-primary/10 text-primary"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {post.status === "published" ? "published" : "draft"}
                  </span>
                  <time dateTime={post.created_at}>
                    Tạo lúc {formatter.format(new Date(post.created_at))}
                  </time>
                </div>

                <h2 className="mt-3 text-2xl font-semibold text-card-foreground">{post.title}</h2>
                <p className="mt-2 line-clamp-2 text-sm leading-7 text-muted">
                  {post.excerpt || post.content || "Bài viết chưa có mô tả ngắn."}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {isPublished ? (
                  <Link
                    href={`/posts/${post.slug}`}
                    className="inline-flex items-center rounded-full border border-border px-4 py-2 text-sm font-medium text-card-foreground transition hover:border-primary hover:text-primary"
                  >
                    Xem
                  </Link>
                ) : (
                  <span className="inline-flex items-center rounded-full border border-border bg-stone-50 px-4 py-2 text-sm text-muted">
                    Xem
                  </span>
                )}

                <Link
                  href={`/dashboard/edit/${post.id}`}
                  className="inline-flex items-center rounded-full border border-border px-4 py-2 text-sm font-medium text-card-foreground transition hover:border-primary hover:text-primary"
                >
                  Sửa
                </Link>

                <DeletePostButton postId={post.id} />
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
