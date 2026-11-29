import { CheckIcon, CircleDotIcon, ClockIcon, HourglassIcon, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";

/** GEN-11: booking statuses exactly as the backend returns them (flight and hotel bookings). */
export type BookingStatus = "Pending Payment" | "Confirmed" | "Completed" | "Expired" | "Cancelled";

/** Colours follow the canvas StyleGuide board; the word and an icon are always shown too. */
const STYLE: Record<BookingStatus, { variant: "default" | "success" | "mist" | "destructive"; Icon: typeof CheckIcon }> = {
  "Pending Payment": { variant: "default", Icon: ClockIcon },
  Confirmed: { variant: "success", Icon: CheckIcon },
  Completed: { variant: "mist", Icon: CircleDotIcon },
  Expired: { variant: "destructive", Icon: HourglassIcon },
  Cancelled: { variant: "destructive", Icon: XIcon },
};

/** The status word is always shown (never colour alone). Unknown values render as a neutral badge. */
export function StatusBadge({ status }: { status: BookingStatus | (string & {}) }) {
  const style = STYLE[status as BookingStatus];
  if (!style) return <Badge variant="outline">{status}</Badge>;
  const { variant, Icon } = style;
  return (
    <Badge variant={variant}>
      <Icon aria-hidden />
      {status}
    </Badge>
  );
}
