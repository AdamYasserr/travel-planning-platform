"use client";

import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";

import { buttonVariants } from "@/components/ui/button";

/** GEN-05: every list longer than 10 rows is paginated with this page size. */
export const PAGE_SIZE = 10;

interface PaginationProps {
  page: number;
  /** Total pages from the API (`pages` / `pagination.totalPages`). Renders nothing when there is one page. */
  pages: number;
  /** Client lists: called with the new page. */
  onPageChange?: (page: number) => void;
  /** Server-rendered lists: build a link per page instead (e.g. p => `?page=${p}`). */
  hrefFor?: (page: number) => string;
  className?: string;
}

/** Numbered pages with previous/next. Use `onPageChange` (client) or `hrefFor` (server pages). */
export function Pagination({ page, pages, onPageChange, hrefFor, className }: PaginationProps) {
  if (pages <= 1) return null;

  const items = pageItems(page, pages);
  const control = (target: number, content: React.ReactNode, label: string, active = false, disabled = false) => {
    const classes = cn(
      buttonVariants({ variant: active ? "default" : "ghost", size: "icon" }),
      "tabular rounded-pill",
      disabled && "pointer-events-none opacity-40",
    );
    if (hrefFor && !disabled) {
      return (
        <Link href={hrefFor(target)} className={classes} aria-label={label} aria-current={active ? "page" : undefined}>
          {content}
        </Link>
      );
    }
    return (
      <button
        type="button"
        className={classes}
        aria-label={label}
        aria-current={active ? "page" : undefined}
        disabled={disabled}
        onClick={() => onPageChange?.(target)}
      >
        {content}
      </button>
    );
  };

  return (
    <nav aria-label="Pagination" className={cn("flex flex-wrap items-center justify-center gap-1", className)}>
      {control(page - 1, <ChevronLeftIcon />, "Previous page", false, page <= 1)}
      {items.map((item, index) =>
        item === "gap" ? (
          <span key={`gap-${index}`} className="px-2 text-ink-muted" aria-hidden>
            …
          </span>
        ) : (
          <span key={item}>{control(item, item, `Page ${item}`, item === page)}</span>
        ),
      )}
      {control(page + 1, <ChevronRightIcon />, "Next page", false, page >= pages)}
      <span className="sr-only" aria-live="polite">
        Page {page} of {pages}
      </span>
    </nav>
  );
}

/** 1 … 4 5 6 … 12 */
function pageItems(page: number, pages: number): (number | "gap")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const set = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
  const sorted = [...set].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("gap");
    out.push(p);
  });
  return out;
}
