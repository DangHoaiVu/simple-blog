import { PostForm } from "@/components/dashboard/post-form";

export default function NewPostPage() {
  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] border border-border/70 bg-card/95 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
        <h1 className="text-3xl font-semibold tracking-tight text-card-foreground">Tạo bài viết mới</h1>
        <p className="mt-2 text-sm text-muted">
          Điền đầy đủ nội dung, chọn trạng thái và lưu bài viết vào dashboard của bạn.
        </p>
        <div className="mt-8">
          <PostForm />
        </div>
      </div>
    </section>
  );
}
