import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppShell } from "@/components/app-shell";
import { ProfileEditor } from "@/components/profile-editor";

export const metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const unreadCount = await prisma.notification.count({
    where: { recipientId: user.id, read: false },
  });

  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <div className="mx-auto max-w-xl space-y-4">
        <ProfileEditor name={user.name} bio={user.bio} />
        <section className="surface-panel p-5 text-sm text-[var(--muted)]">
          <p className="font-semibold text-[var(--ink)]">Account</p>
          <p className="mt-1">
            Signed in as <span className="text-[var(--ink)]">{user.email}</span>{" "}
            (@{user.username}). Password changes are intentionally out of scope
            for this portfolio demo.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
