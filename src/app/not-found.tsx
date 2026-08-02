import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="font-[family-name:var(--font-display)] text-5xl tracking-tight">
        404
      </p>
      <p className="mt-3 text-[var(--muted)]">
        That page left the feed. Head back while the signal is strong.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-xl bg-[var(--signal)] px-5 py-3 text-sm font-semibold text-white"
      >
        Back to Pulse
      </Link>
    </div>
  );
}
