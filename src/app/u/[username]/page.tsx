import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getProfileByUsername } from "@/lib/posts";
import { AppShell } from "@/components/app-shell";
import { Avatar } from "@/components/ui/avatar";
import { FollowButton } from "@/components/follow-button";
import { PostCard } from "@/components/post-card";

type ProfilePageProps = {
  params: Promise<{ username: string }>;
};

export async function generateMetadata({ params }: ProfilePageProps) {
  const { username } = await params;
  return { title: `@${username}` };
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { username } = await params;
  const viewer = await getSessionUser();
  const profile = await getProfileByUsername(username, viewer?.id);

  if (!profile) notFound();

  const unreadCount = viewer
    ? await prisma.notification.count({
        where: { recipientId: viewer.id, read: false },
      })
    : 0;

  return (
    <AppShell user={viewer} unreadCount={unreadCount}>
      <section className="surface-panel animate-rise overflow-hidden">
        <div
          className="h-28 sm:h-36"
          style={{
            background: `linear-gradient(120deg, hsl(${profile.avatarHue} 45% 35%), hsl(${(profile.avatarHue + 50) % 360} 50% 22%))`,
          }}
        />
        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
            <Avatar name={profile.name} hue={profile.avatarHue} size="lg" />
            {viewer && !profile.isSelf ? (
              <FollowButton
                username={profile.username}
                initialFollowing={profile.isFollowing}
              />
            ) : null}
            {viewer && profile.isSelf ? (
              <Link
                href="/settings"
                className="rounded-xl border border-black/10 px-4 py-2.5 text-sm font-semibold hover:bg-black/5"
              >
                Edit profile
              </Link>
            ) : null}
          </div>

          <div className="mt-4">
            <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
              {profile.name}
            </h1>
            <p className="text-[var(--muted)]">@{profile.username}</p>
            {profile.bio ? (
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed">
                {profile.bio}
              </p>
            ) : null}
            <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <div>
                <dt className="inline text-[var(--muted)]">Posts </dt>
                <dd className="inline font-semibold">{profile._count.posts}</dd>
              </div>
              <div>
                <dt className="inline text-[var(--muted)]">Followers </dt>
                <dd className="inline font-semibold">
                  {profile._count.followers}
                </dd>
              </div>
              <div>
                <dt className="inline text-[var(--muted)]">Following </dt>
                <dd className="inline font-semibold">
                  {profile._count.following}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <div className="mt-6 space-y-4">
        <h2 className="font-[family-name:var(--font-display)] text-xl">
          Posts
        </h2>
        {profile.posts.length === 0 ? (
          <div className="surface-panel p-8 text-center text-[var(--muted)]">
            No posts yet.
          </div>
        ) : (
          profile.posts.map((post) => (
            <PostCard key={post.id} post={post} showComposer={Boolean(viewer)} />
          ))
        )}
      </div>
    </AppShell>
  );
}
