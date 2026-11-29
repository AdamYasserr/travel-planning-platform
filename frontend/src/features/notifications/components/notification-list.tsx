"use client";

import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

import { Pagination } from "@/components/shared/pagination";
import { EmptyState, QueryState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api/errors";
import { formatDateTime } from "@/lib/dates";

import { useMarkAllRead, useMarkRead, useNotifications } from "../hooks";

/** GEN-01: all notifications, newest first, 10 per page, with mark as read. */
export function NotificationList() {
  const [page, setPage] = useState(1);
  const query = useNotifications(page);
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();
  const unread = query.data?.unread ?? 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-body text-ink-muted" aria-live="polite">
          {query.data ? (unread > 0 ? `${unread} unread` : "All caught up") : " "}
        </p>
        {unread > 0 ? (
          <Button
            variant="secondary"
            disabled={markAll.isPending}
            onClick={() =>
              markAll.mutate(undefined, {
                onSuccess: () => toast.success("All notifications marked as read"),
                onError: (e) => toast.error(errorMessage(e)),
              })
            }
          >
            Mark all as read
          </Button>
        ) : null}
      </div>

      <QueryState
        query={query}
        isEmpty={(data) => data.items.length === 0}
        empty={
          <EmptyState
            title="No notifications yet"
            description="Booking confirmations, refunds and flight changes will show up here."
          />
        }
      >
        {(data) => (
          <>
            <ul className="flex flex-col gap-2">
              {data.items.map((n) => (
                <li
                  key={n._id}
                  className={cn("flex flex-col gap-2 rounded-card p-5 sm:flex-row sm:items-start", n.isRead ? "bg-surface" : "bg-tint-sage")}
                >
                  <div className="flex flex-1 flex-col gap-1">
                    <p className="flex items-center gap-2 font-semibold">
                      {!n.isRead ? <span className="size-2 shrink-0 rounded-pill bg-action" aria-hidden /> : null}
                      {n.title}
                      <span className="sr-only">({n.isRead ? "read" : "unread"})</span>
                    </p>
                    <p className="text-body text-ink">{n.message}</p>
                    <p className="tabular text-caption text-ink-muted">{formatDateTime(n.createdAt)}</p>
                  </div>
                  {!n.isRead ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="self-start"
                      disabled={markRead.isPending && markRead.variables === n._id}
                      onClick={() => markRead.mutate(n._id, { onError: (e) => toast.error(errorMessage(e)) })}
                    >
                      Mark as read
                    </Button>
                  ) : (
                    <span className="text-caption text-ink-muted sm:self-center">Read</span>
                  )}
                </li>
              ))}
            </ul>
            <Pagination page={data.page} pages={data.pages} onPageChange={setPage} />
          </>
        )}
      </QueryState>
    </div>
  );
}
