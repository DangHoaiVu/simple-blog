"use client";

import { createClient } from "@/lib/supabase/client";
import type { Post } from "@/types/database";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

type SearchFormProps = {
  currentQuery?: string;
};

export function SearchForm({ currentQuery = "" }: SearchFormProps) {
  const router = useRouter();
  const [keyword, setKeyword] = useState(currentQuery);
  const [suggestions, setSuggestions] = useState<Post[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const supabase = createClient();
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchSuggestions = async () => {
      const q = keyword.trim();
      if (q.length < 2) {
        setSuggestions([]);
        return;
      }

      setIsLoading(true);
      const { data } = await supabase
        .from("posts")
        .select("*")
        .eq("status", "published")
        .ilike("title", `%${q}%`)
        .limit(5);

      setSuggestions(data || []);
      setIsLoading(false);
    };

    const debounceId = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(debounceId);
  }, [keyword, supabase]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedKeyword = keyword.trim();
    setShowSuggestions(false);

    if (!trimmedKeyword) {
      router.push("/search");
      return;
    }

    router.push(`/search?q=${encodeURIComponent(trimmedKeyword)}`);
  };

  const handleChange = (value: string) => {
    setKeyword(value);
    setShowSuggestions(true);

    if (value.trim() === "") {
      router.push("/search");
    }
  };

  return (
    <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
      <div ref={wrapperRef} className="relative w-full">
        <input
          type="text"
          value={keyword}
          onChange={(event) => handleChange(event.target.value)}
          onFocus={() => setShowSuggestions(true)}
          placeholder="Tìm kiếm bài viết..."
          className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-card-foreground outline-none transition focus:border-primary"
        />
        
        {showSuggestions && keyword.trim().length >= 2 && (
          <div className="absolute left-0 top-full z-50 mt-2 w-full">
            <div className="rounded-xl border border-border bg-white p-2 shadow-lg">
              {isLoading ? (
                <div className="p-3 text-center text-sm text-muted">Đang tìm...</div>
              ) : suggestions.length > 0 ? (
                <ul className="flex flex-col gap-1">
                  {suggestions.map((post) => (
                    <li key={post.id}>
                      <button
                        type="button"
                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-card-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                        onClick={() => {
                          setShowSuggestions(false);
                          router.push(`/posts/${post.slug}`);
                        }}
                      >
                        {post.title}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-3 text-center text-sm text-muted">Không tìm thấy gợi ý</div>
              )}
            </div>
          </div>
        )}
      </div>
      <button
        type="submit"
        className="inline-flex shrink-0 items-center justify-center rounded-2xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
      >
        Tìm kiếm
      </button>
    </form>
  );
}
