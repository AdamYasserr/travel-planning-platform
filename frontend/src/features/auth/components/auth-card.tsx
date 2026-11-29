import type { ReactNode } from "react";

/** Centered card used by every auth page. */
export function AuthCard({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
      <div className="flex flex-col gap-6 rounded-card bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-headline font-bold text-ink">{title}</h1>
          {description ? <p className="text-body text-ink-muted">{description}</p> : null}
        </div>
        {children}
      </div>
    </div>
  );
}
