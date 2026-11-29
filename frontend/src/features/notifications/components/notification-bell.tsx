"use client";

import Link from "next/link";
import { BellIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { errorMessage } from "@/lib/api/errors";
import { formatRelative } from "@/lib/dates";

import { useLatestNotifications, useMarkAllRead, useMarkRead } from "../hooks";

/** GEN-01: bell with the unread count and the latest five notifications. */
export function NotificationBell() {
  const latest = useLatestNotifications();
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();
  const unread = latest.data?.unread ?? 0;
  const label = unread > 0 ? `Notifications, ${unread} unread` : "Notifications";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={label} className="relative rounded-pill">
          <BellIcon className="size-5" aria-hidden />
          {unread > 0 ? (
            <span
              aria-hidden
              className="tabular absolute top-1 right-1 flex min-w-5 items-center justify-center rounded-pill bg-action px-1 text-caption font-bold text-on-action"
            >
              {unread > 99 ? "99+" : unread}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-2">
        <div className="flex items-center justify-between gap-2 px-2 py-1">
          <DropdownMenuLabel className="p-0 text-lead font-semibold text-ink">Notifications</DropdownMenuLabel>
          {unread > 0 ? (
            <Button
              variant="link"
              size="sm"
              className="px-0"
              disabled={markAll.isPending}
              onClick={() => markAll.mutate(undefined, { onError: (e) => toast.error(errorMessage(e)) })}
            >
              Mark all as read
            </Button>
          ) : null}
        </div>
        <DropdownMenuSeparator />
        {latest.isPending ? (
          <p className="px-3 py-4 text-ink-muted">Loading…</p>
        ) : latest.error ? (
          <p className="px-3 py-4 text-warning-ink">{errorMessage(latest.error)}</p>
        ) : latest.data.items.length === 0 ? (
          <p className="px-3 py-4 text-ink-muted">You have no notifications yet.</p>
        ) : (
          latest.data.items.map((n) => (
            <DropdownMenuItem
              key={n._id}
              className="flex flex-col items-start gap-1 py-3"
              onSelect={() => {
                if (!n.isRead) markRead.mutate(n._id);
              }}
            >
              <span className="flex w-full items-center gap-2">
                {!n.isRead ? <span className="size-2 shrink-0 rounded-pill bg-action" aria-hidden /> : null}
                <span className="flex-1 font-semibold">{n.title}</span>
                <span className="sr-only">{n.isRead ? "Read" : "Unread"}</span>
              </span>
              <span className="line-clamp-2 text-caption text-ink-muted">{n.message}</span>
              <span className="text-caption text-ink-muted">{formatRelative(n.createdAt)}</span>
            </DropdownMenuItem>
          ))
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="justify-center font-semibold text-action">
          <Link href="/notifications">See all notifications</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
