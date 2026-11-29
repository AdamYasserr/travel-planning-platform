import type { Metadata } from "next";

import { AuthCard } from "@/features/auth/components/auth-card";
import { RegisterForm } from "@/features/auth/components/register-form";
import { safeNext } from "@/features/auth/roles";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a free Wayfare account to book trips, plan itineraries and share stories.",
};

/** ACC-01 */
export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const { next } = await searchParams;
  return (
    <AuthCard title="Create your account" description="It takes a minute. You can book and plan right after.">
      <RegisterForm next={safeNext(Array.isArray(next) ? next[0] : next)} />
    </AuthCard>
  );
}
