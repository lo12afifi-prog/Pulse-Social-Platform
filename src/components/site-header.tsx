import Link from "next/link";
import { Bell, Home, LogOut, Settings, UserRound } from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

type SiteHeaderProps = {
  user: SessionUser | null;
  unreadCount?: number;
};

export function SiteHeader({ user, unreadCount = 0 }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-black/8 bg-[color-mix(in_oklab,var(--paper)_86%,transparent)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href={user ? "/feed" : "/"} className="group flex items-center gap-2">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--ink)] text-[var(--signal)] shadow-[0_0_0_1px_rgba(255,255,255,0.08)_inset]">
            <span className="pulse-dot absolute h-2.5 w-2.5 rounded-full bg-[var(--signal)]" />
          </span>
          <div className="leading-none">
            <p className="font-[family-name:var(--font-display)] text-xl tracking-tight text-[var(--ink)]">
              Pulse
            </p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--muted)]">
              social, calmly
            </p>
          </div>
        </Link>

        {user ? (
          <nav className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/feed"
              className="rounded-xl px-3 py-2 text-sm font-medium text-[var(--ink)] hover:bg-black/5"
            >
              <span className="inline-flex items-center gap-1.5">
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">Feed</span>
              </span>
            </Link>
            <Link
              href="/notifications"
              className="relative rounded-xl px-3 py-2 text-sm font-medium text-[var(--ink)] hover:bg-black/5"
            >
              <span className="inline-flex items-center gap-1.5">
                <Bell className="h-4 w-4" />
                <span className="hidden sm:inline">Alerts</span>
              </span>
              {unreadCount > 0 ? (
                <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--signal)] px-1 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              ) : null}
            </Link>
            <Link
              href={`/u/${user.username}`}
              className="rounded-xl px-3 py-2 text-sm font-medium text-[var(--ink)] hover:bg-black/5"
            >
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="h-4 w-4" />
                <span className="hidden sm:inline">Profile</span>
              </span>
            </Link>
            <Link
              href="/settings"
              className="rounded-xl px-3 py-2 text-sm font-medium text-[var(--ink)] hover:bg-black/5"
            >
              <Settings className="h-4 w-4" />
            </Link>
            <div className="ml-1 hidden items-center gap-2 border-l border-black/10 pl-3 sm:flex">
              <Avatar name={user.name} hue={user.avatarHue} size="sm" />
              <span className="text-sm font-medium">@{user.username}</span>
            </div>
            <form action={logoutAction}>
              <Button variant="ghost" type="submit" className="px-3" aria-label="Sign out">
                <LogOut className="h-4 w-4" />
              </Button>
            </form>
          </nav>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl px-3 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-black/5"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-[var(--signal)] px-4 py-2 text-sm font-semibold text-white shadow-[0_10px_30px_-12px_rgba(255,77,109,0.7)]"
            >
              Join Pulse
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
