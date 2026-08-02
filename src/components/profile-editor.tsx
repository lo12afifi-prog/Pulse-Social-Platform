"use client";

import { useActionState } from "react";
import { updateProfileAction, type SocialState } from "@/app/actions/social";
import { Button } from "@/components/ui/button";

const initial: SocialState = {};

type ProfileEditorProps = {
  name: string;
  bio: string;
};

export function ProfileEditor({ name, bio }: ProfileEditorProps) {
  const [state, action, pending] = useActionState(updateProfileAction, initial);

  return (
    <form action={action} className="surface-panel space-y-4 p-5">
      <div>
        <h2 className="font-[family-name:var(--font-display)] text-2xl">
          Edit profile
        </h2>
        <p className="text-sm text-[var(--muted)]">
          Username stays stable so links don&apos;t break.
        </p>
      </div>
      <label className="block space-y-1.5 text-sm font-medium">
        Display name
        <input name="name" className="field" defaultValue={name} required />
      </label>
      <label className="block space-y-1.5 text-sm font-medium">
        Bio
        <textarea
          name="bio"
          className="field min-h-24"
          defaultValue={bio}
          maxLength={160}
        />
      </label>
      {state.error ? (
        <p className="text-sm text-[var(--signal)]">{state.error}</p>
      ) : null}
      {state.success ? (
        <p className="text-sm text-[var(--teal)]">{state.success}</p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
