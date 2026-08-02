"use client";

import { useState, useTransition } from "react";
import { toggleFollowAction } from "@/app/actions/social";
import { Button } from "@/components/ui/button";

type FollowButtonProps = {
  username: string;
  initialFollowing: boolean;
};

export function FollowButton({
  username,
  initialFollowing,
}: FollowButtonProps) {
  const [following, setFollowing] = useState(initialFollowing);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-1">
      <Button
        variant={following ? "ghost" : "primary"}
        disabled={pending}
        onClick={() => {
          startTransition(async () => {
            setError(null);
            setFollowing((value) => !value);
            const result = await toggleFollowAction(username);
            if (result.error) {
              setFollowing((value) => !value);
              setError(result.error);
            }
          });
        }}
      >
        {pending ? "Updating…" : following ? "Following" : "Follow"}
      </Button>
      {error ? <p className="text-xs text-[var(--signal)]">{error}</p> : null}
    </div>
  );
}
