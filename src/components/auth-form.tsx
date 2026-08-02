"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  loginAction,
  registerAction,
  type ActionState,
} from "@/app/actions/auth";
import { Button } from "@/components/ui/button";

const initial: ActionState = {};

type AuthFormProps = {
  mode: "login" | "register";
};

export function AuthForm({ mode }: AuthFormProps) {
  const action = mode === "login" ? loginAction : registerAction;
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} className="space-y-4">
      {mode === "register" ? (
        <>
          <label className="block space-y-1.5 text-sm font-medium">
            Display name
            <input name="name" className="field" required minLength={2} />
          </label>
          <label className="block space-y-1.5 text-sm font-medium">
            Username
            <input
              name="username"
              className="field"
              required
              minLength={3}
              pattern="[a-zA-Z0-9_]+"
              placeholder="alex"
            />
          </label>
        </>
      ) : null}

      <label className="block space-y-1.5 text-sm font-medium">
        Email
        <input
          name="email"
          type="email"
          className="field"
          required
          placeholder="alex@pulse.app"
          defaultValue={mode === "login" ? "alex@pulse.app" : undefined}
        />
      </label>

      <label className="block space-y-1.5 text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          className="field"
          required
          minLength={6}
          defaultValue={mode === "login" ? "password123" : undefined}
        />
      </label>

      {state.error ? (
        <p className="rounded-xl bg-[var(--signal)]/10 px-3 py-2 text-sm text-[var(--signal)]">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending
          ? "Please wait…"
          : mode === "login"
            ? "Enter Pulse"
            : "Create account"}
      </Button>

      <p className="text-center text-sm text-[var(--muted)]">
        {mode === "login" ? (
          <>
            New here?{" "}
            <Link href="/register" className="font-semibold text-[var(--ink)] underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[var(--ink)] underline">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
