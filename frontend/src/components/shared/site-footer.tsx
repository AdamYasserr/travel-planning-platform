import Link from "next/link";

import { LogoMark } from "./logo";

const LINKS = [
  { label: "Flights", href: "/flights" },
  { label: "Hotels", href: "/hotels" },
  { label: "Trip ideas", href: "/itineraries/explore" },
  { label: "Stories", href: "/blog" },
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
];

/** GEN-14: site footer. */
export function SiteFooter() {
  return (
    <footer className="mt-auto bg-tint-sage">
      <div className="mx-auto flex max-w-content flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="flex max-w-xs flex-col gap-2">
          <span className="flex items-center gap-2 text-lead font-bold">
            <LogoMark />
            Contour
          </span>
          <p className="text-caption text-ink-muted">Plan, book and share trips in one calm place.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-8 gap-y-1 sm:grid-cols-3">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-touch items-center text-body text-ink hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="pb-8 text-center text-caption text-ink-muted">GIU Software Project I · Winter 2026 · Stripe test mode only</p>
    </footer>
  );
}
