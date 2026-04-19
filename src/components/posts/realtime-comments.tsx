"use client";

import { createClient } from "@/lib/supabase/client";
import type { Comment } from "@/types/database";
import { useEffect, useState } from "react";
import { CommentList } from "./comment-list";

type CommentWithProfile = Comment & {
  profiles: {
    display_name: string | null;
    avatar_url: string | null;
  } | null;
};

type RealtimeCommentsProps = {
  postId: string;
  initialComments: Comment[];
};

export function RealtimeComments({
  postId,
  initialComments,
}: RealtimeCommentsProps) {
  const [comments, setComments] = useState<CommentWithProfile[]>(
    initialComments as CommentWithProfile[],
  );

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`comments:${postId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "comments",
          filter: `post_id=eq.${postId}`,
        },
        (payload) => {
          void (async () => {
            const insertedCommentId = payload.new.id;

            if (typeof insertedCommentId !== "string") {
              return;
            }

            const { data, error } = await supabase
              .from("comments")
              .select("id, post_id, author_id, content, created_at, profiles(display_name, avatar_url)")
              .eq("id", insertedCommentId)
              .maybeSingle();

            if (error || !data) {
              return;
            }

            const nextComment: CommentWithProfile = {
              id: data.id,
              post_id: data.post_id,
              author_id: data.author_id,
              content: data.content,
              created_at: data.created_at,
              profiles: Array.isArray(data.profiles)
                ? (data.profiles[0] ?? null)
                : (data.profiles ?? null),
            };

            setComments((currentComments) => {
              if (currentComments.some((comment) => comment.id === nextComment.id)) {
                return currentComments;
              }

              return [...currentComments, nextComment];
            });
          })();
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [postId]);

  return <CommentList comments={comments} />;
}
