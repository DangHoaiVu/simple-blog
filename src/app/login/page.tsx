import { LoginForm } from "@/components/auth/login-form";
import Link from "next/link";

type LoginPageProps = {
  searchParams: Promise<{
    message?: string;
    email?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const message = params.message;
  const email = params.email;

  return (
    <section className="mx-auto flex min-h-[calc(100vh-80px)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[2rem] border border-border/70 bg-card/95 p-8 shadow-xl backdrop-blur">
          <div className="mb-6">
            <h1 className="text-3xl font-semibold tracking-tight text-card-foreground">
              Đăng nhập vào Simple Blog
            </h1>
            <p className="mt-3 text-sm text-muted">
              Chưa có tài khoản?{" "}
              <Link href="/register" className="font-medium text-primary hover:text-primary/80">
                Đăng ký ngay
              </Link>
            </p>
          </div>

          {message ? (
            <div className="mb-5 rounded-2xl border border-primary/20 bg-primary/10 px-4 py-3 text-sm text-primary">
              {message}
            </div>
          ) : null}

          <LoginForm initialEmail={email} />
        </div>

        <div className="rounded-[2rem] border border-border/70 bg-gradient-to-br from-white via-amber-50 to-primary/10 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
          <span className="inline-flex rounded-full bg-white px-3 py-1 text-sm font-medium text-primary shadow-sm">
            Quyền truy cập dashboard
          </span>
          <h2 className="mt-6 text-4xl font-semibold tracking-tight text-card-foreground">
            Đăng nhập để quản lý bài viết, sửa nội dung và phản hồi bình luận.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted">
            Bạn có thể đăng nhập bằng email và mật khẩu hoặc dùng GitHub OAuth. Sau khi xác thực
            thành công, hệ thống sẽ chuyển thẳng vào dashboard.
          </p>
          <div className="mt-8 grid gap-3 text-sm text-muted">
            <div className="rounded-2xl border border-border bg-white px-4 py-3">Quản lý bài viết cá nhân</div>
            <div className="rounded-2xl border border-border bg-white px-4 py-3">Xem trước bài đã xuất bản</div>
            <div className="rounded-2xl border border-border bg-white px-4 py-3">Bình luận theo tài khoản Supabase</div>
          </div>
        </div>
      </div>
    </section>
  );
}
