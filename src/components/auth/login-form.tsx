"use client";

import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useState, useTransition } from "react";

type AuthMode = "password" | "github" | null;

type LoginFormProps = {
  initialEmail?: string;
};

export function LoginForm({ initialEmail }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail ?? "");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>(null);
  const [isPending, startTransition] = useTransition();

  const handlePasswordLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    startTransition(() => {
      setAuthMode("password");

      void (async () => {
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          if (error.message === "Invalid login credentials") {
            setErrorMessage("Email hoặc mật khẩu chưa đúng.");
          } else {
            setErrorMessage(error.message);
          }
          setAuthMode(null);
          return;
        }

        router.replace("/dashboard");
        router.refresh();
      })();
    });
  };

  const handleGithubLogin = () => {
    setErrorMessage(null);

    startTransition(() => {
      setAuthMode("github");

      void (async () => {
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "github",
          options: {
            redirectTo: `${window.location.origin}/auth/callback`,
            queryParams: {
              prompt: "select_account",
            },
          },
        });

        if (error) {
          setErrorMessage(error.message);
          setAuthMode(null);
        }
      })();
    });
  };

  return (
    <div className="space-y-5">
      <form className="space-y-5" onSubmit={handlePasswordLogin}>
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
            disabled={isPending}
            className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-card-foreground outline-none transition focus:border-primary"
            placeholder="Nhập mật khẩu"
          />
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-primary transition hover:text-primary/80"
            >
              Quên mật khẩu?
            </Link>
          </div>
        </div>

        {errorMessage ? (
          <div className="rounded-2xl border border-danger/20 bg-red-50 px-4 py-3 text-sm text-danger">
            {errorMessage}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex w-full items-center justify-center rounded-2xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending && authMode === "password" ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>
      </form>

      <div className="relative flex items-center justify-center">
        <span className="absolute inset-x-0 h-px bg-border" />
        <span className="relative bg-card px-3 text-sm text-muted">Hoặc</span>
      </div>

      <button
        type="button"
        onClick={handleGithubLogin}
        disabled={isPending}
        className="inline-flex w-full items-center justify-center rounded-2xl border border-border bg-white px-5 py-3 text-sm font-medium text-card-foreground transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending && authMode === "github" ? "Đang chuyển đến GitHub..." : "Đăng nhập với GitHub"}
      </button>
    </div>
  );
}
