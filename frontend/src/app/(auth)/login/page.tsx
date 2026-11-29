import type { Metadata } from "next";

import { AuthCard } from "@/features/auth/components/auth-card";
import { LoginForm } from "@/features/auth/components/login-form";
import { safeNext } from "@/features/auth/roles";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to book flights and hotels, and to plan and share your trips.",
};

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? null;

/** ACC-04 / ACC-05 / ACC-10. ?next= returns the user to the page they wanted; ?reason= shows a banner. */
export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  return (
    <AuthCard title="Welcome back" description="Log in to your Contour account.">
      <LoginForm next={safeNext(first(params.next))} reason={first(params.reason)} />
    </AuthCard>
  );
}
