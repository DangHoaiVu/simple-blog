"use client";

import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useState, useTransition } from "react";

type ProfileFormProps = {
  profile: Profile;
};

export function ProfileForm({ profile }: ProfileFormProps) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(profile.display_name ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? "");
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
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          setErrorMessage(userError?.message ?? "Phiên đăng nhập không hợp lệ.");
          return;
        }

        const { error } = await supabase
          .from("profiles")
          .update({
            display_name: displayName || null,
            avatar_url: avatarUrl || null,
          })
          .eq("id", user.id);

        if (error) {
          setErrorMessage(error.message);
          return;
        }

        setSuccessMessage("Cập nhật thành công!");
        router.refresh();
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
          disabled={isPending}
          className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-card-foreground outline-none transition focus:border-primary"
          placeholder="Nhập tên hiển thị"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="avatar_url" className="text-sm font-medium text-card-foreground">
          URL ảnh đại diện
        </label>
        <input
          id="avatar_url"
          type="url"
          value={avatarUrl}
          onChange={(event) => setAvatarUrl(event.target.value)}
          disabled={isPending}
          className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-card-foreground outline-none transition focus:border-primary"
          placeholder="https://example.com/avatar.jpg"
        />
      </div>

      {avatarUrl ? (
        <div className="rounded-3xl border border-border/70 bg-stone-50 p-5">
          <p className="mb-4 text-sm font-medium text-card-foreground">Xem trước ảnh đại diện</p>
          <div
            aria-label="Xem trước avatar"
            className="h-28 w-28 rounded-full border border-border bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url("${avatarUrl}")` }}
          />
        </div>
      ) : null}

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
        className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Đang cập nhật..." : "Lưu thay đổi"}
      </button>
    </form>
  );
}
