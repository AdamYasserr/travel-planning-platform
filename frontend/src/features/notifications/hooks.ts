"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/features/auth/auth-provider";
import { PAGE_SIZE } from "@/components/shared/pagination";

import { notificationsApi } from "./api";

const KEY = ["notifications"] as const;
/** GEN-01: light polling. Paused while the tab is hidden; also refetches when the tab gets focus. */
const POLL_MS = 60 * 1000;

/** Signed in, and no pending temporary password (every other route answers 403 until it is changed). */
function useNotificationsEnabled(): boolean {
  const { user } = useAuth();
  return Boolean(user && !user.mustChangePassword);
}

/** One page of notifications (page size 10) with the unread count. */
export function useNotifications(page: number) {
  const enabled = useNotificationsEnabled();
  return useQuery({
    queryKey: [...KEY, "page", page],
    queryFn: () => notificationsApi.list(page, PAGE_SIZE),
    enabled,
    placeholderData: keepPreviousData,
    refetchInterval: POLL_MS,
  });
}

/** Latest five for the bell, polled every 60 s. */
export function useLatestNotifications() {
  const enabled = useNotificationsEnabled();
  return useQuery({
    queryKey: [...KEY, "latest"],
    queryFn: () => notificationsApi.list(1, 5),
    enabled,
    refetchInterval: POLL_MS,
  });
}

export function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationsApi.markRead,
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useMarkAllRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
