"use client";

import { useActionState, useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import {
  captionHelperAction,
  createPostAction,
  type SocialState,
} from "@/app/actions/social";
import { Button } from "@/components/ui/button";

const initial: SocialState = {};

export function Composer() {
  const [content, setContent] = useState("");
  const [postState, postAction, postPending] = useActionState(
    createPostAction,
    initial,
  );
  const [aiState, aiAction, aiPending] = useActionState(
    captionHelperAction,
    initial,
  );

  useEffect(() => {
    if (postState.success) {
      setContent("");
    }
  }, [postState.success]);

  return (
    <section className="surface-panel animate-rise overflow-hidden p-4 sm:p-5">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl tracking-tight">
            What&apos;s the signal?
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Keep it under 500 characters. Dead CTAs are banned here.
          </p>
        </div>
        <span className="text-xs font-medium tabular-nums text-[var(--muted)]">
          {content.length}/500
        </span>
      </div>

      <form action={postAction} className="space-y-3">
        <textarea
          name="content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={4}
          maxLength={500}
          placeholder="Share something worth someone else's attention…"
          className="field min-h-28 resize-y"
          required
        />
        {postState.error ? (
          <p className="text-sm text-[var(--signal)]">{postState.error}</p>
        ) : null}
        {postState.success ? (
          <p className="text-sm text-[var(--teal)]">Live on the feed.</p>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="submit" disabled={postPending || !content.trim()}>
            {postPending ? "Publishing…" : "Publish to feed"}
          </Button>
          <p className="text-xs text-[var(--muted)]">
            Moderation stub runs on every post.
          </p>
        </div>
      </form>

      <div className="mt-5 border-t border-black/8 pt-4">
        <form action={aiAction} className="space-y-3">
          <label className="block text-sm font-medium text-[var(--ink)]">
            Caption helper
            <span className="ml-2 text-xs font-normal text-[var(--muted)]">
              works offline without an API key
            </span>
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              name="prompt"
              defaultValue={content}
              placeholder="Topic or rough draft"
              className="field"
            />
            <Button
              type="submit"
              variant="secondary"
              disabled={aiPending}
              className="shrink-0"
            >
              <Sparkles className="h-4 w-4" />
              {aiPending ? "Thinking…" : "Suggest"}
            </Button>
          </div>
        </form>

        {aiState.suggestions?.length ? (
          <div className="mt-3 space-y-2">
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
              {aiState.source === "openai" ? "OpenAI suggestions" : "Offline suggestions"}
            </p>
            <ul className="space-y-2">
              {aiState.suggestions.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onClick={() => setContent(suggestion)}
                    className="w-full rounded-xl border border-black/8 bg-white/60 px-3 py-2.5 text-left text-sm transition hover:border-[var(--teal)]/40 hover:bg-white"
                  >
                    {suggestion}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
