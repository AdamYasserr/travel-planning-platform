"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

import { isActive, type NavItem } from "./nav-config";

/**
 * Layout for /admin, /moderator/airline and /moderator/hotel: sidebar on desktop, scrollable pill bar on
 * phones and tablets. The first item is the dashboard root and only matches exactly.
 */
export function DashboardShell({ title, nav, children }: { title: string; nav: NavItem[]; children: ReactNode }) {
  const pathname = usePathname();

  const item = (link: NavItem, index: number) => {
    const active = isActive(pathname, link.href, index === 0);
    return (
      <Link
        key={link.href}
        href={link.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "inline-flex min-h-touch shrink-0 items-center rounded-pill px-4 text-body font-semibold whitespace-nowrap transition-colors",
          active ? "bg-action text-on-action" : "text-ink hover:bg-tint-sage",
        )}
      >
        {link.label}
      </Link>
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:gap-10">
      <aside className="lg:w-60 lg:shrink-0">
        <p className="px-1 pb-3 text-caption font-semibold text-ink-muted">{title}</p>
        <nav aria-label={title} className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:overflow-visible lg:px-0">
          <div className="flex gap-1 lg:flex-col">{nav.map(item)}</div>
        </nav>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** Placeholder body for dashboard pages that are not built yet (keeps links from 404ing). */
export function ComingSoon({ title, owner }: { title: string; owner?: string }) {
  return (
    <section className="flex flex-col gap-3">
      <h1 className="text-headline font-bold">{title}</h1>
      <div className="rounded-card bg-tint-sand p-6 text-body text-ink">
        This page is planned and not built yet{owner ? ` (${owner})` : ""}.
      </div>
    </section>
  );
}
