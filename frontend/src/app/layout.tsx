import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";

import { Providers } from "@/components/shared/providers";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";

import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Contour · Travel planning and booking", template: "%s · Contour" },
  description: "Search flights and hotels, plan day-by-day trips with a budget, and share stories from the road.",
};

export const viewport: Viewport = {
  // Browser UI colour = the page token (#EEF0EE); metadata cannot read CSS variables.
  themeColor: "#eef0ee",
};

/**
 * Root layout. It reads no cookies, so public pages stay static/ISR. The signed-in user is loaded by
 * AuthProvider (GET /api/auth/me) and, on private pages, server-side by their layout guard.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-field bg-action px-4 text-on-action focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:inline-flex focus:min-h-touch focus:items-center"
        >
          Skip to content
        </a>
        <Providers>
          <SiteHeader />
          <main id="main" className="flex flex-1 flex-col">
            {children}
          </main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
