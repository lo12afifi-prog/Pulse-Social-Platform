import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getFeedPosts } from "@/lib/posts";
import { AppShell } from "@/components/app-shell";
import { Composer } from "@/components/composer";
import { PostCard } from "@/components/post-card";

export const metadata = {
  title: "Feed",
};

export default async function FeedPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const [posts, unreadCount, people] = await Promise.all([
    getFeedPosts(user.id),
    prisma.notification.count({
      where: { recipientId: user.id, read: false },
    }),
    prisma.user.findMany({
      where: { id: { not: user.id } },
      take: 4,
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        username: true,
        name: true,
        bio: true,
        avatarHue: true,
        followers: {
          where: { followerId: user.id },
          select: { id: true },
        },
      },
    }),
  ]);

  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-4">
          <Composer />
          {posts.length === 0 ? (
            <div className="surface-panel p-8 text-center text-[var(--muted)]">
              No posts yet. Be the first signal on the wire.
            </div>
          ) : (
            posts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <section className="surface-panel p-4">
            <h2 className="font-[family-name:var(--font-display)] text-lg">
              Who to follow
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Seeded people ready for demo walks.
            </p>
            <ul className="mt-4 space-y-3">
              {people.map((person) => (
                <li key={person.id}>
                  <Link
                    href={`/u/${person.username}`}
                    className="block rounded-xl p-2 transition hover:bg-black/5"
                  >
                    <p className="text-sm font-semibold">{person.name}</p>
                    <p className="text-xs text-[var(--muted)]">
                      @{person.username}
                      {person.followers.length > 0 ? " · following" : ""}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section className="surface-panel p-4 text-sm text-[var(--muted)]">
            <p className="font-semibold text-[var(--ink)]">Portfolio tip</p>
            <p className="mt-1 leading-relaxed">
              Walk a recruiter through publish → like → comment → follow →
              notification. That path is the demo.
            </p>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
