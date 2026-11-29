import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

/** Full-page message used by /403, not-found and the error boundaries (ACC-11). */
export function StatusPage({
  code,
  title,
  description,
  actions,
}: {
  code: string;
  title: string;
  description: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="mx-auto flex w-full max-w-prose flex-1 flex-col items-start justify-center gap-4 px-4 py-16">
      <p className="tabular rounded-pill bg-tint-sand px-3 py-1 text-caption font-semibold text-ink">{code}</p>
      <h1 className="text-headline font-bold text-ink sm:text-display">{title}</h1>
      <p className="text-lead text-ink-muted">{description}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {actions ?? (
          <Button asChild>
            <Link href="/">Go to the home page</Link>
          </Button>
        )}
      </div>
    </section>
  );
}
