"use client";

import { StatusPage } from "@/components/shared/status-page";
import { Button } from "@/components/ui/button";

/** Error boundary for every route below the root layout (GEN-16). */
export default function RouteError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <StatusPage
      code="Error"
      title="Something went wrong on this page"
      description="It may be a short hiccup on our side. Try again, and if it keeps happening come back in a few minutes."
      actions={<Button onClick={() => retry()}>Try again</Button>}
    />
  );
}
