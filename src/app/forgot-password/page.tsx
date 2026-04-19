import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-80px)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full gap-8 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-[2rem] border border-border/70 bg-gradient-to-br from-white via-amber-50 to-primary/10 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
          <span className="inline-flex rounded-full bg-white px-3 py-1 text-sm font-medium text-primary shadow-sm">
            Khôi phục tài khoản
          </span>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-card-foreground">
            Gửi liên kết đặt lại mật khẩu đến email của bạn.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted">
            Nhập đúng email đã dùng để đăng ký. Sau khi gửi thành công, hệ thống sẽ gửi liên kết
            đặt lại mật khẩu đến hộp thư của bạn.
          </p>
          <div className="mt-8">
            <Link
              href="/login"
              className="inline-flex items-center rounded-full border border-border bg-white px-5 py-3 text-sm font-medium text-card-foreground transition hover:border-primary hover:text-primary"
            >
              Quay lại đăng nhập
            </Link>
          </div>
        </div>

        <div className="rounded-[2rem] border border-border/70 bg-card/95 p-8 shadow-xl backdrop-blur">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-card-foreground">Quên mật khẩu</h2>
            <p className="mt-2 text-sm text-muted">
              Hệ thống sẽ gửi email chứa liên kết để bạn tạo mật khẩu mới.
            </p>
          </div>
          <ForgotPasswordForm />
        </div>
      </div>
    </section>
  );
}
