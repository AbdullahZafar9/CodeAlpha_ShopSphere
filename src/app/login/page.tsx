import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/auth-forms";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const session = await getSession();
  const { next } = await searchParams;
  if (session) redirect(typeof next === "string" ? next : "/");

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to see your cart and orders."
      footer="By continuing you agree to this demo store's pretend terms."
    >
      <LoginForm next={typeof next === "string" ? next : undefined} />
    </AuthShell>
  );
}
