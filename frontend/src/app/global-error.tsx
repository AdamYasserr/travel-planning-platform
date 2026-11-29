"use client";

import "./globals.css";

/** Replaces the root layout when it fails. Must render its own <html> and <body>. */
export default function GlobalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-page px-4 font-sans text-ink">
        <title>Something went wrong · Contour</title>
        <div className="flex max-w-prose flex-col gap-4">
          <h1 className="text-headline font-bold">Something went wrong</h1>
          <p className="text-lead text-ink-muted">The app could not load. Try again in a moment.</p>
          <button
            type="button"
            onClick={() => retry()}
            className="h-touch w-fit rounded-control bg-action px-5 font-semibold text-on-action"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
