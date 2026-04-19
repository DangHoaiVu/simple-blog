import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import Link from "next/link";

export default function ResetPasswordPage() {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-80px)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[2rem] border border-border/70 bg-card/95 p-8 shadow-xl backdrop-blur">
          <div className="mb-6">
            <h1 className="text-3xl font-semibold tracking-tight text-card-foreground">
              Đặt lại mật khẩu
            </h1>
            <p className="mt-2 text-sm text-muted">
              Nhập mật khẩu mới và xác nhận lại để hoàn tất quá trình đổi mật khẩu.
            </p>
          </div>
          <ResetPasswordForm />
        </div>

        <div className="rounded-[2rem] border border-border/70 bg-gradient-to-br from-primary/10 via-white to-amber-50 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
          <span className="inline-flex rounded-full bg-white px-3 py-1 text-sm font-medium text-primary shadow-sm">
            Bảo mật tài khoản
          </span>
          <h2 className="mt-6 text-4xl font-semibold tracking-tight text-card-foreground">
            Tạo mật khẩu mới đủ mạnh để tiếp tục sử dụng dashboard.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted">
            Sau khi cập nhật thành công, bạn sẽ được chuyển thẳng vào dashboard. Nếu liên kết đã
            hết hạn, hãy quay lại trang quên mật khẩu để yêu cầu email mới.
          </p>
          <div className="mt-8">
            <Link
              href="/forgot-password"
              className="inline-flex items-center rounded-full border border-border bg-white px-5 py-3 text-sm font-medium text-card-foreground transition hover:border-primary hover:text-primary"
            >
              Gửi lại email đặt lại mật khẩu
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
