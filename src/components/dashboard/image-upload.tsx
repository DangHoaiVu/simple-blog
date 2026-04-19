"use client";

import { createClient } from "@/lib/supabase/client";
import type { ChangeEvent } from "react";
import { useState, useTransition } from "react";

type ImageUploadProps = {
  onUpload: (url: string) => void;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export function ImageUpload({ onUpload }: ImageUploadProps) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setErrorMessage(null);

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Vui lòng chọn đúng tệp hình ảnh.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage("Kích thước ảnh tối đa là 5MB.");
      event.target.value = "";
      return;
    }

    startTransition(() => {
      void (async () => {
        const supabase = createClient();
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          setErrorMessage(userError?.message ?? "Bạn cần đăng nhập để tải ảnh.");
          event.target.value = "";
          return;
        }

        const safeFileName = file.name.replace(/\s+/g, "-");
        const filePath = `${user.id}/${Date.now()}-${safeFileName}`;
        const { error } = await supabase.storage
          .from("post-images")
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
          });

        if (error) {
          setErrorMessage(`Upload ảnh thất bại: ${error.message}`);
          event.target.value = "";
          return;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("post-images").getPublicUrl(filePath);

        setUploadedImageUrl(publicUrl);
        onUpload(publicUrl);
        event.target.value = "";
      })();
    });
  };

  return (
    <div className="space-y-4 rounded-3xl border border-border/70 bg-stone-50 p-5">
      <div>
        <p className="text-sm font-medium text-card-foreground">Tải ảnh bìa</p>
        <p className="mt-1 text-sm text-muted">
          Chọn ảnh từ máy tính. Hệ thống hỗ trợ tệp hình ảnh tối đa 5MB.
        </p>
      </div>

      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        disabled={isPending}
        className="block w-full cursor-pointer rounded-2xl border border-border bg-white px-4 py-3 text-sm text-card-foreground file:mr-4 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-foreground"
      />

      {errorMessage ? (
        <div className="rounded-2xl border border-danger/20 bg-red-50 px-4 py-3 text-sm text-danger">
          {errorMessage}
        </div>
      ) : null}

      {isPending ? (
        <div className="rounded-2xl border border-primary/20 bg-primary/10 px-4 py-3 text-sm text-primary">
          Đang tải ảnh lên...
        </div>
      ) : null}

      {uploadedImageUrl ? (
        <div className="space-y-3">
          <p className="text-sm font-medium text-card-foreground">Ảnh đã tải lên</p>
          <div
            aria-label="Ảnh đã tải lên"
            className="h-44 w-full rounded-3xl border border-border bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url("${uploadedImageUrl}")` }}
          />
        </div>
      ) : null}
    </div>
  );
}
