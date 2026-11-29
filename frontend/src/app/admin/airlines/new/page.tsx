import type { Metadata } from "next";

import { ComingSoon } from "@/components/shared/dashboard-shell";

export const metadata: Metadata = { title: "New airline" };

/** Placeholder: replace with the real page (keeps the sidebar link from 404ing). */
export default function AdminAirlinesNewPage() {
  return <ComingSoon title="New airline" />;
}
