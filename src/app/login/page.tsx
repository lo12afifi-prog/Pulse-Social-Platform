import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";
import { AuthForm } from "@/components/auth-form";

export const metadata = {
  title: "Sign in",
};

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect("/feed");

  return (
    <AppShell user={null}>
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="surface-panel hidden overflow-hidden p-8 lg:block">
          <p className="font-[family-name:var(--font-display)] text-4xl tracking-tight">
            Come back to a quieter feed.
          </p>
          <p className="mt-3 max-w-md text-[var(--muted)]">
            Pulse keeps the loops recruiters care about — identity, content,
            relationships — without drowning the UI in chrome.
          </p>
          <div className="mt-8 rounded-2xl bg-[var(--ink)] p-5 text-[var(--paper)]">
            <p className="text-xs uppercase tracking-[0.18em] text-white/50">
              Seeded accounts
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>alex@pulse.app</li>
              <li>jordan@pulse.app</li>
              <li>sam@pulse.app</li>
              <li>riley@pulse.app</li>
            </ul>
            <p className="mt-4 text-sm text-white/70">
              Password for all: <span className="text-white">password123</span>
            </p>
          </div>
        </section>

        <section className="surface-panel p-6 sm:p-8">
          <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
            Sign in
          </h1>
          <p className="mt-1 mb-6 text-sm text-[var(--muted)]">
            Demo credentials are prefilled so you can move fast.
          </p>
          <AuthForm mode="login" />
        </section>
      </div>
    </AppShell>
  );
}
