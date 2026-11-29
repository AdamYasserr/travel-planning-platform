import type { Metadata } from "next";

import { ComingSoon } from "@/components/shared/dashboard-shell";

export const metadata: Metadata = { title: "New hotel" };

/** Placeholder: replace with the real page (keeps the sidebar link from 404ing). */
export default function AdminHotelsNewPage() {
  return <ComingSoon title="New hotel" />;
}
