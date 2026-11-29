import type { Metadata } from "next";
import Link from "next/link";

import { StatusPage } from "@/components/shared/status-page";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "No access", robots: { index: false } };

/** ACC-11: shown when a signed-in user opens a page their role may not use (requireRole redirects here). */
export default function ForbiddenPage() {
  return (
    <StatusPage
      code="403"
      title="You do not have access to this page"
      description="Your account cannot open this area. If you think it should, sign in with the right account or contact an administrator."
      actions={
        <>
          <Button asChild>
            <Link href="/">Go to the home page</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/login">Sign in with another account</Link>
          </Button>
        </>
      }
    />
  );
}
