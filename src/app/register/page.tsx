import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";
import { AuthForm } from "@/components/auth-form";

export const metadata = {
  title: "Join",
};

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect("/feed");

  return (
    <AppShell user={null}>
      <section className="mx-auto max-w-md surface-panel p-6 sm:p-8">
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Join Pulse
        </h1>
        <p className="mt-1 mb-6 text-sm text-[var(--muted)]">
          Create a local account. Data lives in your SQLite file.
        </p>
        <AuthForm mode="register" />
      </section>
    </AppShell>
  );
}
