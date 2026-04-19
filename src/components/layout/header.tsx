import { logout } from "@/app/actions/auth";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-semibold tracking-tight text-card-foreground">
          Simple Blog
        </Link>

        <nav className="flex items-center gap-2 text-sm">
          <Link
            href="/"
            className="rounded-full px-4 py-2 text-card-foreground transition hover:bg-white hover:text-primary"
          >
            Trang chủ
          </Link>
          <Link
            href="/search"
            className="rounded-full px-4 py-2 text-card-foreground transition hover:bg-white hover:text-primary"
          >
            Tìm kiếm
          </Link>

          {user ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-full px-4 py-2 text-card-foreground transition hover:bg-white hover:text-primary"
              >
                Dashboard
              </Link>
              <Link
                href="/profile"
                className="rounded-full px-4 py-2 text-card-foreground transition hover:bg-white hover:text-primary"
              >
                Profile
              </Link>
              <form action={logout}>
                <button
                  type="submit"
                  className="rounded-full bg-primary px-4 py-2 font-medium text-primary-foreground transition hover:bg-primary/90"
                >
                  Đăng xuất
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-card-foreground transition hover:bg-white hover:text-primary"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="rounded-full border border-border bg-white px-4 py-2 font-medium text-card-foreground transition hover:border-primary hover:text-primary"
              >
                Đăng ký
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
