import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getNotificationsForUser } from "@/lib/notifications";
import { markNotificationsReadAction } from "@/app/actions/social";
import { AppShell } from "@/components/app-shell";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { relativeTime, truncate } from "@/lib/utils";

export const metadata = {
  title: "Notifications",
};

export default async function NotificationsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const notifications = await getNotificationsForUser(user.id);
  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
            Activity
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Likes, comments, and follows land here.
          </p>
        </div>
        {unreadCount > 0 ? (
          <form action={markNotificationsReadAction}>
            <Button type="submit" variant="ghost">
              Mark all read
            </Button>
          </form>
        ) : null}
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="surface-panel p-8 text-center text-[var(--muted)]">
            No activity yet. Interact with a few posts to light this up.
          </div>
        ) : (
          notifications.map((item) => (
            <article
              key={item.id}
              className={`surface-panel flex gap-3 p-4 ${
                item.read ? "opacity-80" : "ring-1 ring-[var(--signal)]/25"
              }`}
            >
              <Avatar
                name={item.actor.name}
                hue={item.actor.avatarHue}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-relaxed">
                  <Link
                    href={`/u/${item.actor.username}`}
                    className="font-semibold hover:underline"
                  >
                    {item.actor.name}
                  </Link>{" "}
                  {item.message}
                  {item.post ? (
                    <>
                      :{" "}
                      <span className="text-[var(--muted)]">
                        “{truncate(item.post.content, 80)}”
                      </span>
                    </>
                  ) : null}
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {relativeTime(item.createdAt)}
                  {!item.read ? " · unread" : ""}
                </p>
              </div>
            </article>
          ))
        )}
      </div>
    </AppShell>
  );
}
