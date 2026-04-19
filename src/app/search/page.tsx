import { SearchForm } from "@/components/search/search-form";
import { createClient } from "@/lib/supabase/server";
import type { Post } from "@/types/database";
import Link from "next/link";
import type { ReactNode } from "react";

const formatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
});

type SearchPageProps = {
  searchParams: Promise<{
    q?: string;
  }>;
};

type SearchResult = Post & {
  profiles: {
    display_name: string | null;
  } | null;
};

function getKeywords(query: string) {
  return query
    .trim()
    .split(/\s+/)
    .map((keyword) => keyword.trim())
    .filter(Boolean);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlightText(text: string, query: string): ReactNode {
  const keywords = getKeywords(query);

  if (!text || keywords.length === 0) {
    return text;
  }

  const pattern = new RegExp(`(${keywords.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(pattern);

  return parts.map((part, index) => {
    const isMatch = keywords.some((keyword) => part.toLowerCase() === keyword.toLowerCase());

    if (!isMatch) {
      return <span key={`${part}-${index}`}>{part}</span>;
    }

    return (
      <mark
        key={`${part}-${index}`}
        className="rounded bg-amber-200 px-1 text-card-foreground"
      >
        {part}
      </mark>
    );
  });
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const supabase = await createClient();

  const { data, error } = query
    ? await supabase
        .from("posts")
        .select(
          "id, author_id, title, slug, cover_image, content, excerpt, status, created_at, updated_at, published_at, profiles(display_name)",
        )
        .eq("status", "published")
        .or(`title.ilike.%${query}%,content.ilike.%${query}%,excerpt.ilike.%${query}%`)
        .order("published_at", { ascending: false })
    : { data: null, error: null };

  const results: SearchResult[] = (data ?? []).map((item) => ({
    id: item.id,
    author_id: item.author_id,
    title: item.title,
    slug: item.slug,
    cover_image: item.cover_image,
    content: item.content,
    excerpt: item.excerpt,
    status: item.status,
    created_at: item.created_at,
    updated_at: item.updated_at,
    published_at: item.published_at,
    profiles: Array.isArray(item.profiles) ? (item.profiles[0] ?? null) : (item.profiles ?? null),
  }));

  return (
    <section className="mx-auto flex min-h-[calc(100vh-80px)] w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] border border-border/70 bg-card/95 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
        <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
          Tìm kiếm bài viết
        </span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-card-foreground">
          Tìm nội dung đã xuất bản trong Simple Blog
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
          Nhập từ khóa theo tiêu đề hoặc nội dung bài viết. Kết quả chỉ hiển thị các bài đã xuất bản.
        </p>

        <div className="mt-6">
          <SearchForm key={query || "empty"} currentQuery={query} />
        </div>
      </div>

      {query ? (
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-card-foreground">Kết quả tìm kiếm</h2>
            <p className="mt-1 text-sm text-muted">
              Tìm thấy <span className="font-medium text-card-foreground">{results.length}</span>{" "}
              kết quả cho từ khóa{" "}
              <span className="font-medium text-primary">&quot;{query}&quot;</span>.
            </p>
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-3xl border border-danger/20 bg-red-50 px-6 py-5 text-sm text-danger">
          Không thể tìm kiếm bài viết: {error.message}
        </div>
      ) : query ? (
        results.length > 0 ? (
          <div className="grid gap-6">
            {results.map((post) => (
              <article
                key={post.id}
                className="rounded-3xl border border-border/70 bg-card/90 p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
                  <span>{post.profiles?.display_name ?? "Tác giả ẩn danh"}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-border" />
                  <time dateTime={post.published_at ?? post.created_at}>
                    {formatter.format(new Date(post.published_at ?? post.created_at))}
                  </time>
                </div>

                <h3 className="mt-3 text-2xl font-semibold text-card-foreground">
                  <Link href={`/posts/${post.slug}`} className="hover:text-primary">
                    {highlightText(post.title, query)}
                  </Link>
                </h3>

                <p className="mt-3 line-clamp-4 text-sm leading-7 text-muted">
                  {highlightText(
                    post.excerpt || post.content || "Bài viết chưa có phần mô tả ngắn.",
                    query,
                  )}
                </p>

                <div className="mt-6">
                  <Link
                    href={`/posts/${post.slug}`}
                    className="inline-flex items-center rounded-full border border-border px-4 py-2 text-sm font-medium text-card-foreground transition hover:border-primary hover:text-primary"
                  >
                    Xem bài viết
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-border bg-white/70 px-6 py-12 text-center text-sm text-muted">
            Không tìm thấy kết quả
          </div>
        )
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-white/70 px-6 py-12 text-center text-sm text-muted">
          Nhập từ khóa để tìm kiếm
        </div>
      )}
    </section>
  );
}
