import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/auth-forms";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Create account" };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const session = await getSession();
  const { next } = await searchParams;
  if (session) redirect(typeof next === "string" ? next : "/");

  return (
    <AuthShell
      title="Create your account"
      subtitle="One cart, every device. It takes about ten seconds."
      footer="No card required — this store is a demo."
    >
      <RegisterForm next={typeof next === "string" ? next : undefined} />
    </AuthShell>
  );
}
