/**
 * GEN-06 date helpers. The backend stores and returns UTC instants (ISO strings).
 * Flight times are always shown in the airport's own IANA zone (Airport.timeZone, e.g. "Africa/Cairo").
 */

type Instant = string | Date;

const toDate = (value: Instant) => (value instanceof Date ? value : new Date(value));

/** "Mon 8 Dec, 14:05" in the airport's zone. Pass { withZone: true } to append the short zone name ("GMT+2"). */
export function formatInAirportTz(utcInstant: Instant, ianaZone: string, options: { withZone?: boolean } = {}): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: ianaZone,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    ...(options.withZone ? { timeZoneName: "short" } : {}),
  }).format(toDate(utcInstant));
}

/** "14:05" in the airport's zone. */
export function formatTimeInAirportTz(utcInstant: Instant, ianaZone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: ianaZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(toDate(utcInstant));
}

/** "8 Dec 2026" (date only, viewer's zone; pass a zone for calendar dates tied to a place). */
export function formatDate(value: Instant, ianaZone?: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: ianaZone }).format(
    toDate(value),
  );
}

/** "8 Dec 2026, 14:05" in the viewer's zone (notifications, audit logs, created/updated stamps). */
export function formatDateTime(value: Instant): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(toDate(value));
}

/** "5 min ago", "3 h ago", "2 days ago", then a date. */
export function formatRelative(value: Instant, now: Date = new Date()): string {
  const seconds = Math.round((now.getTime() - toDate(value).getTime()) / 1000);
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
  if (seconds < 7 * 86400) {
    const days = Math.floor(seconds / 86400);
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }
  return formatDate(value);
}

/** Offset in minutes of `ianaZone` from UTC at the given instant (Cairo in winter -> 120). */
function zoneOffsetMinutes(instant: Date, ianaZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: ianaZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - instant.getTime()) / 60000);
}

/**
 * Form input -> API: a local wall-clock time at an airport ("2026-12-08T14:05" from <input type="datetime-local">)
 * to a UTC ISO string ("2026-12-08T12:05:00.000Z" for Africa/Cairo). Handles DST by re-checking the offset.
 */
export function localToUtc(localDateTime: string, ianaZone: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(localDateTime);
  if (!match) throw new Error(`Expected YYYY-MM-DDTHH:mm, got "${localDateTime}"`);
  const [, y, mo, d, h, mi, s] = match;
  const wallAsUtc = Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(s ?? 0));
  let guess = wallAsUtc - zoneOffsetMinutes(new Date(wallAsUtc), ianaZone) * 60000;
  guess = wallAsUtc - zoneOffsetMinutes(new Date(guess), ianaZone) * 60000;
  return new Date(guess).toISOString();
}

/** API -> form input: a UTC instant to "YYYY-MM-DDTHH:mm" wall-clock time at the airport (for datetime-local). */
export function utcToLocalInput(utcInstant: Instant, ianaZone: string): string {
  const date = toDate(utcInstant);
  const shifted = new Date(date.getTime() + zoneOffsetMinutes(date, ianaZone) * 60000);
  return shifted.toISOString().slice(0, 16);
}

/** Today's calendar date "YYYY-MM-DD" in the viewer's zone (min value for date inputs). */
export function todayIsoDate(now: Date = new Date()): string {
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}
