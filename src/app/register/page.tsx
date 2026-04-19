import { RegisterForm } from "@/components/auth/register-form";
import Link from "next/link";

export default function RegisterPage() {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-80px)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[2rem] border border-border/70 bg-gradient-to-br from-primary/10 via-white to-amber-50 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
          <span className="inline-flex rounded-full bg-white px-3 py-1 text-sm font-medium text-primary shadow-sm">
            Tạo tài khoản mới
          </span>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-card-foreground">
            Bắt đầu viết bài, lưu nháp và xuất bản nội dung của riêng bạn.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted">
            Sau khi đăng ký, profile sẽ được tạo tự động trong Supabase. Bạn có thể đăng nhập để
            truy cập dashboard và quản lý toàn bộ bài viết của mình.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm text-muted">
            <span className="rounded-full border border-border bg-white px-4 py-2">Tạo profile tự động</span>
            <span className="rounded-full border border-border bg-white px-4 py-2">Hỗ trợ draft và published</span>
            <span className="rounded-full border border-border bg-white px-4 py-2">Bình luận theo tài khoản</span>
          </div>
        </div>

        <div className="rounded-[2rem] border border-border/70 bg-card/95 p-8 shadow-xl backdrop-blur">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-card-foreground">Đăng ký</h2>
            <p className="mt-2 text-sm text-muted">
              Đã có tài khoản?{" "}
              <Link href="/login" className="font-medium text-primary hover:text-primary/80">
                Đăng nhập ngay
              </Link>
            </p>
          </div>
          <RegisterForm />
        </div>
      </div>
    </section>
  );
}
