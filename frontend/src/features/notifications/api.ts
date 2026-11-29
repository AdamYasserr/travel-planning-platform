import { api } from "@/lib/api/client";

import type { AppNotification, NotificationPage } from "./types";

/** backend/src/modules/notifications/notifications.controller.ts */
export const notificationsApi = {
  list: (page = 1, limit = 10) => api.get<NotificationPage>("/notifications", { query: { page, limit } }),
  markRead: (id: string) => api.patch<AppNotification>(`/notifications/${id}/read`),
  markAllRead: () => api.patch<{ updated: number }>("/notifications/read-all"),
};
