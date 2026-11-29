"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { errorMessage } from "@/lib/api/errors";

/** GEN-04: nothing to show. Say what is empty and offer the next step. */
export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: ReactNode;
  /** Usually a Button or Link: "Search flights". */
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-3 rounded-card bg-tint-sage px-6 py-10 text-center", className)}>
      <p className="text-title font-semibold text-ink">{title}</p>
      {description ? <p className="max-w-prose text-body text-ink-muted">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

/** GEN-16: loading placeholder. `rows` skeleton bars, announced to screen readers. */
export function LoadingState({ rows = 3, label = "Loading", className }: { rows?: number; label?: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={cn("flex flex-col gap-3", className)}>
      <span className="sr-only">{label}…</span>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
}

/** GEN-16: something failed. Shows the backend's message and a retry button. */
export function ErrorState({
  error,
  title = "We could not load this",
  onRetry,
  className,
}: {
  error?: unknown;
  title?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div role="alert" className={cn("flex flex-col items-center gap-3 rounded-card bg-warning-tint px-6 py-10 text-center", className)}>
      <p className="text-title font-semibold text-warning-ink">{title}</p>
      {error !== undefined ? <p className="max-w-prose text-body text-warning-ink">{errorMessage(error)}</p> : null}
      {onRetry ? (
        <Button variant="outline" onClick={onRetry} className="mt-2">
          Try again
        </Button>
      ) : null}
    </div>
  );
}

interface QueryLike<T> {
  data: T | undefined;
  error: unknown;
  isPending: boolean;
  refetch: () => unknown;
}

/**
 * Loading / error / empty / data in one place for a TanStack query.
 *   <QueryState query={q} isEmpty={(d) => d.items.length === 0} empty={<EmptyState title="No bookings yet" />}>
 *     {(data) => <List items={data.items} />}
 *   </QueryState>
 */
export function QueryState<T>({
  query,
  children,
  isEmpty,
  empty,
  loading,
}: {
  query: QueryLike<T>;
  children: (data: T) => ReactNode;
  isEmpty?: (data: T) => boolean;
  empty?: ReactNode;
  loading?: ReactNode;
}) {
  if (query.isPending) return <>{loading ?? <LoadingState />}</>;
  if (query.error || query.data === undefined) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  if (isEmpty?.(query.data)) return <>{empty}</>;
  return <>{children(query.data)}</>;
}
