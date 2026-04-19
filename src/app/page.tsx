import { createClient } from "@/lib/supabase/server";
import type { Post, PostWithAuthor } from "@/types/database";
import Link from "next/link";

const formatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
});

const POSTS_PER_PAGE = 5;

type HomePageProps = {
  searchParams: Promise<{
    page?: string;
  }>;
};

export default async function Home({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const parsedPage = Number(params.page);
  const requestedPage =
    Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.floor(parsedPage) : 1;

  const supabase = await createClient();
  const { count, error: countError } = await supabase
    .from("posts")
    .select("id", { count: "exact", head: true })
    .eq("status", "published");

  const totalPosts = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalPosts / POSTS_PER_PAGE));
  const currentPage = Math.min(requestedPage, totalPages);
  const from = (currentPage - 1) * POSTS_PER_PAGE;
  const to = from + POSTS_PER_PAGE - 1;

  const { data, error } = await supabase
    .from("posts")
    .select(
      "id, author_id, title, slug, cover_image, excerpt, content, status, created_at, updated_at, published_at, profiles(display_name, avatar_url)",
    )
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .range(from, to);

  const posts: PostWithAuthor[] = (data ?? []).map((item) => ({
    id: item.id,
    author_id: item.author_id,
    title: item.title,
    slug: item.slug,
    cover_image: item.cover_image,
    excerpt: item.excerpt,
    content: item.content,
    status: item.status,
    created_at: item.created_at,
    updated_at: item.updated_at,
    published_at: item.published_at,
    profiles: Array.isArray(item.profiles) ? (item.profiles[0] ?? null) : (item.profiles ?? null),
  }));
  const postIds = posts.map((post) => post.id);
  const { data: likesData } =
    postIds.length > 0
      ? await supabase.from("likes").select("post_id").in("post_id", postIds)
      : { data: [] as Array<Pick<Post, "id"> & { post_id: string }> };
  const likeCountMap = new Map<string, number>();

  for (const like of likesData ?? []) {
    likeCountMap.set(like.post_id, (likeCountMap.get(like.post_id) ?? 0) + 1);
  }

  const hasPreviousPage = currentPage > 1;
  const hasNextPage = currentPage < totalPages;
  const previousPageHref = `/?page=${currentPage - 1}`;
  const nextPageHref = `/?page=${currentPage + 1}`;
  const displayError = countError ?? error;

  return (
    <section className="mx-auto flex min-h-[calc(100vh-80px)] w-full max-w-6xl flex-col gap-12 px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] border border-border/70 bg-card/90 px-8 py-10 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur">
        <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
          Next.js 15/16 App Router + Supabase
        </span>
        <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-card-foreground sm:text-5xl">
          Simple Blog cho bài viết công khai, dashboard cá nhân và bình luận theo tài khoản.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
          Toàn bộ bài viết bên dưới chỉ hiển thị khi đã được xuất bản. Người dùng đăng nhập có thể
          vào dashboard để tạo nháp, chỉnh sửa và xuất bản bài viết của mình.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
          >
            Mở dashboard
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center rounded-full border border-border bg-white px-5 py-3 text-sm font-medium text-card-foreground transition hover:border-primary hover:text-primary"
          >
            Tạo tài khoản
          </Link>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-card-foreground">Bài viết mới nhất</h2>
            <p className="mt-1 text-sm text-muted">Danh sách bài viết đã xuất bản công khai.</p>
          </div>
          <span className="rounded-full bg-white/80 px-4 py-2 text-sm text-muted shadow-sm">
            {totalPosts} bài viết
          </span>
        </div>

        {displayError ? (
          <div className="rounded-3xl border border-danger/20 bg-red-50 px-6 py-5 text-sm text-danger">
            Không thể tải danh sách bài viết: {displayError.message}
          </div>
        ) : posts.length > 0 ? (
          <>
            <div className="grid gap-6">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="rounded-3xl border border-border/70 bg-card/90 p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  {post.cover_image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={post.cover_image}
                      alt={post.title}
                      className="mb-5 h-48 w-full rounded-3xl border border-border object-cover"
                    />
                  ) : null}

                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
                    <span>{post.profiles?.display_name ?? "Tác giả ẩn danh"}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-border" />
                    <time dateTime={post.published_at ?? post.created_at}>
                      {formatter.format(new Date(post.published_at ?? post.created_at))}
                    </time>
                  </div>

                  <h3 className="mt-3 text-2xl font-semibold text-card-foreground">
                    <Link href={`/posts/${post.slug}`} className="hover:text-primary">
                      {post.title}
                    </Link>
                  </h3>

                  <p className="mt-3 line-clamp-3 text-sm leading-7 text-muted">
                    {post.excerpt || post.content || "Bài viết chưa có phần mô tả ngắn."}
                  </p>

                  <div className="mt-6 flex items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-2 text-sm text-muted">
                      <span aria-hidden="true">❤️</span>
                      <span>{likeCountMap.get(post.id) ?? 0}</span>
                    </span>
                    <Link
                      href={`/posts/${post.slug}`}
                      className="inline-flex items-center rounded-full border border-border px-4 py-2 text-sm font-medium text-card-foreground transition hover:border-primary hover:text-primary"
                    >
                      Đọc bài viết
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-border/70 bg-white/80 px-6 py-4 shadow-sm sm:flex-row">
              {hasPreviousPage ? (
                <Link
                  href={previousPageHref}
                  className="inline-flex min-w-36 items-center justify-center rounded-full border border-border px-4 py-2 text-sm font-medium text-card-foreground transition hover:border-primary hover:text-primary"
                >
                  ← Trang trước
                </Link>
              ) : (
                <span className="inline-flex min-w-36 cursor-not-allowed items-center justify-center rounded-full border border-border bg-stone-100 px-4 py-2 text-sm font-medium text-muted">
                  ← Trang trước
                </span>
              )}

              <span className="text-sm font-medium text-card-foreground">
                Trang {currentPage} / {totalPages}
              </span>

              {hasNextPage ? (
                <Link
                  href={nextPageHref}
                  className="inline-flex min-w-36 items-center justify-center rounded-full border border-border px-4 py-2 text-sm font-medium text-card-foreground transition hover:border-primary hover:text-primary"
                >
                  Trang sau →
                </Link>
              ) : (
                <span className="inline-flex min-w-36 cursor-not-allowed items-center justify-center rounded-full border border-border bg-stone-100 px-4 py-2 text-sm font-medium text-muted">
                  Trang sau →
                </span>
              )}
            </div>
          </>
        ) : (
          <div className="rounded-3xl border border-dashed border-border bg-white/70 px-6 py-12 text-center text-sm text-muted">
            Chưa có bài viết nào được xuất bản.
          </div>
        )}
      </div>
    </section>
  );
}
