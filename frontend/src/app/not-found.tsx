import type { Metadata } from "next";

import { StatusPage } from "@/components/shared/status-page";

export const metadata: Metadata = { title: "Page not found" };

/** 404 for unknown routes and notFound() calls (ACC-11). */
export default function NotFound() {
  return (
    <StatusPage
      code="404"
      title="We could not find that page"
      description="The link may be old or the page may have moved. Check the address or start again from the home page."
    />
  );
}
