import Link from "next/link";
import { cn } from "@/lib/utils";

/** Wayfare logo mark (drawn with the Contour design tokens): a circle with a small arc and a dot. Decorative unless `title` is given. */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("size-8 text-action", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M9.5 19.5c2.2-4.6 6.6-7 11.5-6.2" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="21.5" cy="13.4" r="2.2" fill="currentColor" />
    </svg>
  );
}

/** Logo mark + wordmark, linking home. */
export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn("inline-flex min-h-touch items-center gap-2 rounded-field font-bold text-lead text-ink", className)}
    >
      <LogoMark />
      <span>Wayfare</span>
    </Link>
  );
}
