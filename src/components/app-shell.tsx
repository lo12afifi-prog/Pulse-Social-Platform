import { SiteHeader } from "@/components/site-header";
import type { SessionUser } from "@/lib/auth";

type AppShellProps = {
  user: SessionUser | null;
  unreadCount?: number;
  children: React.ReactNode;
};

export function AppShell({ user, unreadCount = 0, children }: AppShellProps) {
  return (
    <div className="min-h-screen">
      <SiteHeader user={user} unreadCount={unreadCount} />
      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
