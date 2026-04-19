import { ProfileForm } from "@/components/profile/profile-form";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";
import { redirect } from "next/navigation";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?message=Vui%20l%C3%B2ng%20%C4%91%C4%83ng%20nh%E1%BA%ADp%20%C4%91%E1%BB%83%20ti%E1%BA%BFp%20t%E1%BB%A5c.");
  }

  const { data } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url, created_at, updated_at")
    .eq("id", user.id)
    .maybeSingle();

  const profile: Profile = data ?? {
    id: user.id,
    display_name: null,
    avatar_url: null,
    created_at: "",
    updated_at: "",
  };

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[2rem] border border-border/70 bg-gradient-to-br from-primary/10 via-white to-amber-50 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
          <span className="inline-flex rounded-full bg-white px-3 py-1 text-sm font-medium text-primary shadow-sm">
            Hồ sơ cá nhân
          </span>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-card-foreground">
            Cập nhật tên hiển thị và ảnh đại diện cho tài khoản của bạn.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted">
            Thông tin này sẽ được dùng khi hiển thị tác giả bài viết và bình luận trong Simple Blog.
          </p>
        </div>

        <div className="rounded-[2rem] border border-border/70 bg-card/95 p-8 shadow-xl backdrop-blur">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-card-foreground">Thông tin profile</h2>
            <p className="mt-2 text-sm text-muted">
              Nhập URL ảnh đại diện và tên hiển thị bạn muốn sử dụng.
            </p>
          </div>
          <ProfileForm profile={profile} />
        </div>
      </div>
    </section>
  );
}
