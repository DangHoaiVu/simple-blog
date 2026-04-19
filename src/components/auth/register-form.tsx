"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useState, useTransition } from "react";

export function RegisterForm() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    startTransition(() => {
      void (async () => {
        const supabase = createClient();
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName,
            },
          },
        });

        if (error) {
          setErrorMessage(error.message);
          return;
        }

        if (data.session) {
          setSuccessMessage("Đăng ký thành công. Đang chuyển vào dashboard...");
          router.replace("/dashboard");
          router.refresh();
          return;
        }

        setErrorMessage(
          "Supabase của bạn vẫn đang bật Confirm email, nên đăng ký xong chưa thể vào ngay. Hãy tắt Confirm email trong Authentication -> Providers -> Email.",
        );
      })();
    });
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <label htmlFor="display_name" className="text-sm font-medium text-card-foreground">
          Tên hiển thị
        </label>
        <input
          id="display_name"
          type="text"
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          required
          disabled={isPending}
          className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-card-foreground outline-none transition focus:border-primary"
          placeholder="Nguyễn Văn A"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium text-card-foreground">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          disabled={isPending}
          className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-card-foreground outline-none transition focus:border-primary"
          placeholder="you@example.com"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium text-card-foreground">
          Mật khẩu
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={6}
          disabled={isPending}
          className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-card-foreground outline-none transition focus:border-primary"
          placeholder="Tối thiểu 6 ký tự"
        />
      </div>

      {errorMessage ? (
        <div className="rounded-2xl border border-danger/20 bg-red-50 px-4 py-3 text-sm text-danger">
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div className="rounded-2xl border border-primary/20 bg-primary/10 px-4 py-3 text-sm text-primary">
          {successMessage}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex w-full items-center justify-center rounded-2xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Đang tạo tài khoản..." : "Đăng ký"}
      </button>
    </form>
  );
}
