import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";

export default async function HomePage() {
  const user = await getSessionUser();
  if (user) redirect("/feed");

  return (
    <AppShell user={null}>
      <section className="relative overflow-hidden rounded-[2rem] border border-black/8 bg-[var(--ink)] px-6 py-16 text-[var(--paper)] sm:px-12 sm:py-20">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -right-16 top-8 h-56 w-56 rounded-full bg-[var(--signal)]/30 blur-3xl" />
        <div className="pointer-events-none absolute -left-10 bottom-0 h-48 w-48 rounded-full bg-[var(--teal)]/35 blur-3xl" />

        <div className="relative max-w-2xl animate-rise">
          <p className="mb-4 font-[family-name:var(--font-display)] text-5xl tracking-tight sm:text-7xl">
            Pulse
          </p>
          <h1 className="max-w-xl text-2xl font-medium leading-snug tracking-tight text-white/92 sm:text-3xl">
            A calm social feed you can clone, seed, and demo in minutes.
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-white/70">
            Auth, posts, likes, comments, profiles, follows, notifications, and an
            offline-friendly caption helper — built as a hiring portfolio piece,
            not a feature landfill.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="rounded-xl bg-[var(--signal)] px-5 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_-16px_rgba(255,77,109,0.9)] transition hover:brightness-110"
            >
              Try the demo
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
            >
              Create an account
            </Link>
          </div>
          <p className="mt-6 text-sm text-white/55">
            Demo: <span className="text-white/85">alex@pulse.app</span> /{" "}
            <span className="text-white/85">password123</span>
          </p>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Real social loops",
            body: "Compose, like, comment, follow, and get notified — every primary control does something.",
          },
          {
            title: "Local-first demo",
            body: "Prisma + SQLite + seed data. No Docker, no cloud account required to impress a recruiter.",
          },
          {
            title: "Graceful AI",
            body: "Caption suggestions work offline. Drop in OPENAI_API_KEY when you want the live path.",
          },
        ].map((item, index) => (
          <article
            key={item.title}
            className="surface-panel animate-rise p-5"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <h2 className="font-[family-name:var(--font-display)] text-xl tracking-tight">
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              {item.body}
            </p>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
