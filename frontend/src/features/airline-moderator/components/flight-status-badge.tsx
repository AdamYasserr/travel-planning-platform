import { ClockIcon, PlaneTakeoffIcon, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import type { FlightStatus } from "../types";

const STYLE: Record<FlightStatus, { variant: "success" | "mist" | "destructive"; Icon: typeof ClockIcon }> = {
  Scheduled: { variant: "success", Icon: ClockIcon },
  Departed: { variant: "mist", Icon: PlaneTakeoffIcon },
  Cancelled: { variant: "destructive", Icon: XIcon },
};

/** FLT-30: the status word is always shown, with an icon (never colour alone). */
export function FlightStatusBadge({ status }: { status: FlightStatus | (string & {}) }) {
  const style = STYLE[status as FlightStatus];
  if (!style) return <Badge variant="outline">{status}</Badge>;
  const { variant, Icon } = style;
  return (
    <Badge variant={variant}>
      <Icon aria-hidden />
      {status}
    </Badge>
  );
}