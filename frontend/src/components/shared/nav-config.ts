import type { ResolvedRole } from "@/features/auth/roles";

/** Single list of app routes used by the navbar and dashboard sidebars. Add your page here, not in the components. */
export interface NavItem {
  label: string;
  href: string;
}

const PUBLIC_LINKS: NavItem[] = [
  { label: "Flights", href: "/flights" },
  { label: "Hotels", href: "/hotels" },
  { label: "Trip ideas", href: "/itineraries/explore" },
  { label: "Stories", href: "/blog" },
];

/** GEN-14: top navigation per role. */
export const MAIN_NAV: Record<ResolvedRole, NavItem[]> = {
  guest: PUBLIC_LINKS,
  user: [
    { label: "Flights", href: "/flights" },
    { label: "Hotels", href: "/hotels" },
    { label: "My trips", href: "/itineraries" },
    { label: "Bookings", href: "/bookings" },
    { label: "Stories", href: "/blog" },
  ],
  admin: [
    { label: "Admin", href: "/admin" },
    { label: "Stories", href: "/blog" },
  ],
  airline_moderator: [{ label: "Airline dashboard", href: "/moderator/airline" }],
  hotel_moderator: [{ label: "Hotel dashboard", href: "/moderator/hotel" }],
  moderator_unlinked: [
    { label: "Airline dashboard", href: "/moderator/airline" },
    { label: "Hotel dashboard", href: "/moderator/hotel" },
  ],
};

/** Account menu (signed-in users). */
export const ACCOUNT_NAV: NavItem[] = [
  { label: "Profile", href: "/profile" },
  { label: "Notifications", href: "/notifications" },
  { label: "Change password", href: "/change-password" },
];

/** Dashboard sidebars: every planned page is listed so links never 404 (placeholders until built). */
export const ADMIN_NAV: NavItem[] = [
  { label: "Overview", href: "/admin" },
  { label: "Accounts", href: "/admin/accounts" },
  { label: "Providers", href: "/admin/providers" },
  { label: "Bookings", href: "/admin/bookings" },
  { label: "Reports", href: "/admin/reports" },
  { label: "Audit logs", href: "/admin/audit-logs" },
  { label: "New airline", href: "/admin/airlines/new" },
  { label: "New hotel", href: "/admin/hotels/new" },
];

export const AIRLINE_NAV: NavItem[] = [
  { label: "Dashboard", href: "/moderator/airline" },
  { label: "Profile", href: "/moderator/airline/profile" },
  { label: "Flights", href: "/moderator/airline/flights" },
  { label: "Policies", href: "/moderator/airline/policies" },
];

export const HOTEL_NAV: NavItem[] = [
  { label: "Dashboard", href: "/moderator/hotel" },
  { label: "Profile", href: "/moderator/hotel/profile" },
  { label: "Rooms", href: "/moderator/hotel/rooms" },
  { label: "Room status", href: "/moderator/hotel/room-status" },
  { label: "Policies", href: "/moderator/hotel/policies" },
  { label: "Reservations", href: "/moderator/hotel/reservations" },
];

/** True when `pathname` is `href` or below it (dashboard roots match exactly). */
export function isActive(pathname: string, href: string, exact = false): boolean {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
