/** GEN-01 event types (backend NotificationType). Older notifications may have none. */
export type NotificationType =
  | "booking_confirmed"
  | "booking_cancelled"
  | "refund_created"
  | "refund_refunded"
  | "refund_failed"
  | "flight_schedule_changed"
  | "flight_cancelled"
  | "account_suspended"
  | "account_reactivated"
  | "provider_suspended";

export interface AppNotification {
  _id: string;
  type?: NotificationType | null;
  title: string;
  message: string;
  isRead: boolean;
  payload?: Record<string, unknown>;
  resourceType?: string | null;
  resourceId?: string | null;
  createdAt: string;
}

/** GET /api/notifications -> newest first, plus the unread count. */
export interface NotificationPage {
  items: AppNotification[];
  page: number;
  limit: number;
  total: number;
  unread: number;
  pages: number;
}
