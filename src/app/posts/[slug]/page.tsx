import { CommentForm } from "@/components/posts/comment-form";
import { LikeButton } from "@/components/posts/like-button";
import { RealtimeComments } from "@/components/posts/realtime-comments";
import { createClient } from "@/lib/supabase/server";
import type { CommentWithAuthor, PostWithAuthor } from "@/types/database";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

const formatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
});

type PostDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

async function getPublishedPost(slug: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("posts")
    .select(
      "id, author_id, title, slug, cover_image, excerpt, content, status, created_at, updated_at, published_at, profiles(display_name, avatar_url)",
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return {
    id: data.id,
    author_id: data.author_id,
    title: data.title,
    slug: data.slug,
    cover_image: data.cover_image,
    excerpt: data.excerpt,
    content: data.content,
    status: data.status,
    created_at: data.created_at,
    updated_at: data.updated_at,
    published_at: data.published_at,
    profiles: Array.isArray(data.profiles) ? (data.profiles[0] ?? null) : (data.profiles ?? null),
  } satisfies PostWithAuthor;
}

export async function generateMetadata({
  params,
}: PostDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);

  if (!post) {
    return {
      title: "Không tìm thấy bài viết",
    };
  }

  return {
    title: post.title,
    description: post.excerpt || post.content?.slice(0, 160) || "Bài viết trên Simple Blog",
    openGraph: {
      title: post.title,
      description: post.excerpt || post.content?.slice(0, 160) || "Bài viết trên Simple Blog",
      type: "article",
    },
  };
}

export default async function PostDetailPage({ params }: PostDetailPageProps) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);

  if (!post) {
    notFound();
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { count: likesCount } = await supabase
    .from("likes")
    .select("id", { count: "exact", head: true })
    .eq("post_id", post.id);
  const { data: likedData } = user
    ? await supabase
        .from("likes")
        .select("id")
        .eq("post_id", post.id)
        .eq("user_id", user.id)
        .limit(1)
    : { data: null };
  const { data: commentsData, error: commentsError } = await supabase
    .from("comments")
    .select("id, post_id, author_id, content, created_at, profiles(display_name, avatar_url)")
    .eq("post_id", post.id)
    .order("created_at", { ascending: true });

  const comments: CommentWithAuthor[] = (commentsData ?? []).map((item) => ({
    id: item.id,
    post_id: item.post_id,
    author_id: item.author_id,
    content: item.content,
    created_at: item.created_at,
    profiles: Array.isArray(item.profiles) ? (item.profiles[0] ?? null) : (item.profiles ?? null),
  }));

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <article className="rounded-[2rem] border border-border/70 bg-card/95 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
          <span>{post.profiles?.display_name ?? "Tác giả ẩn danh"}</span>
          <span className="h-1.5 w-1.5 rounded-full bg-border" />
          <time dateTime={post.published_at ?? post.created_at}>
            {formatter.format(new Date(post.published_at ?? post.created_at))}
          </time>
        </div>

        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-card-foreground">
          {post.title}
        </h1>

        {post.cover_image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.cover_image}
            alt={post.title}
            className="mt-6 h-72 w-full rounded-[2rem] border border-border object-cover"
          />
        ) : null}

        {post.excerpt ? (
          <p className="mt-4 rounded-3xl border border-border/70 bg-stone-50 px-5 py-4 text-base leading-7 text-muted">
            {post.excerpt}
          </p>
        ) : null}

        <div className="mt-6">
          <LikeButton
            postId={post.id}
            initialCount={likesCount ?? 0}
            initialLiked={Boolean(likedData && likedData.length > 0)}
          />
        </div>

        <div className="mt-8 whitespace-pre-wrap text-base leading-8 text-card-foreground">
          {post.content}
        </div>
      </article>

      <div className="mt-8 grid gap-6">
        <section className="rounded-[2rem] border border-border/70 bg-card/95 p-6 shadow-sm">
          <h2 className="text-2xl font-semibold text-card-foreground">Bình luận</h2>
          <p className="mt-2 text-sm text-muted">
            Chia sẻ nhận xét của bạn về bài viết này.
          </p>
          <div className="mt-5">
            <CommentForm postId={post.id} />
          </div>
        </section>

        <section className="rounded-[2rem] border border-border/70 bg-card/95 p-6 shadow-sm">
          {commentsError ? (
            <div className="rounded-2xl border border-danger/20 bg-red-50 px-4 py-3 text-sm text-danger">
              Không thể tải bình luận: {commentsError.message}
            </div>
          ) : (
            <RealtimeComments postId={post.id} initialComments={comments || []} />
          )}
        </section>
      </div>
    </section>
  );
}
