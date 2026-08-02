"use client";

import Link from "next/link";
import { useActionState, useOptimistic, useTransition } from "react";
import { Heart, MessageCircle } from "lucide-react";
import {
  addCommentAction,
  toggleLikeAction,
  type SocialState,
} from "@/app/actions/social";
import type { FeedPost } from "@/lib/posts";
import { relativeTime } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

type PostCardProps = {
  post: FeedPost;
  showComposer?: boolean;
};

const initial: SocialState = {};

export function PostCard({ post, showComposer = true }: PostCardProps) {
  const [optimistic, setOptimistic] = useOptimistic({
    likedByMe: post.likedByMe,
    likeCount: post.likeCount,
  });
  const [, startTransition] = useTransition();
  const [commentState, commentAction, commentPending] = useActionState(
    addCommentAction,
    initial,
  );

  function onLike() {
    startTransition(async () => {
      setOptimistic({
        likedByMe: !optimistic.likedByMe,
        likeCount: optimistic.likeCount + (optimistic.likedByMe ? -1 : 1),
      });
      await toggleLikeAction(post.id);
    });
  }

  return (
    <article className="surface-panel animate-rise p-4 sm:p-5">
      <header className="mb-3 flex items-start justify-between gap-3">
        <Link
          href={`/u/${post.author.username}`}
          className="flex items-center gap-3 rounded-xl transition hover:opacity-90"
        >
          <Avatar name={post.author.name} hue={post.author.avatarHue} />
          <div>
            <p className="font-semibold tracking-tight text-[var(--ink)]">
              {post.author.name}
            </p>
            <p className="text-sm text-[var(--muted)]">
              @{post.author.username} · {relativeTime(post.createdAt)}
            </p>
          </div>
        </Link>
      </header>

      <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-[var(--ink)]">
        {post.content}
      </p>

      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={onLike}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
            optimistic.likedByMe
              ? "bg-[var(--signal)]/10 text-[var(--signal)]"
              : "text-[var(--muted)] hover:bg-black/5 hover:text-[var(--ink)]"
          }`}
          aria-pressed={optimistic.likedByMe}
        >
          <Heart
            className={`h-4 w-4 ${optimistic.likedByMe ? "fill-current" : ""}`}
          />
          {optimistic.likeCount}
        </button>
        <span className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--muted)]">
          <MessageCircle className="h-4 w-4" />
          {post.commentCount}
        </span>
      </div>

      {post.comments.length > 0 ? (
        <ul className="mt-4 space-y-3 border-t border-black/8 pt-4">
          {post.comments.map((comment) => (
            <li key={comment.id} className="flex gap-3">
              <Avatar
                name={comment.user.name}
                hue={comment.user.avatarHue}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <Link
                    href={`/u/${comment.user.username}`}
                    className="font-semibold hover:underline"
                  >
                    {comment.user.name}
                  </Link>{" "}
                  <span className="text-[var(--muted)]">
                    {relativeTime(comment.createdAt)}
                  </span>
                </p>
                <p className="text-sm leading-relaxed text-[var(--ink)]">
                  {comment.content}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {showComposer ? (
        <form action={commentAction} className="mt-4 flex gap-2">
          <input type="hidden" name="postId" value={post.id} />
          <input
            name="content"
            placeholder="Add a comment…"
            className="field"
            maxLength={280}
            required
          />
          <Button type="submit" variant="secondary" disabled={commentPending}>
            Reply
          </Button>
        </form>
      ) : null}
      {commentState.error ? (
        <p className="mt-2 text-sm text-[var(--signal)]">{commentState.error}</p>
      ) : null}
    </article>
  );
}
