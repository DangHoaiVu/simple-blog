import type { CommentWithAuthor } from "@/types/database";

const formatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
});

type CommentListProps = {
  comments: CommentWithAuthor[];
};

export function CommentList({ comments }: CommentListProps) {
  if (comments.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-white/70 px-6 py-10 text-center text-sm text-muted">
        Chưa có bình luận nào cho bài viết này.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold text-card-foreground">Danh sách bình luận</h2>
      {comments.map((comment) => (
        <article key={comment.id} className="rounded-3xl border border-border/70 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
            <span className="font-medium text-card-foreground">
              {comment.profiles?.display_name ?? "Người dùng"}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-border" />
            <time dateTime={comment.created_at}>
              {formatter.format(new Date(comment.created_at))}
            </time>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-card-foreground">
            {comment.content}
          </p>
        </article>
      ))}
    </div>
  );
}
