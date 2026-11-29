"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, UserIcon } from "lucide-react";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/auth-provider";
import { NotificationBell } from "@/features/notifications/components/notification-bell";

import { Logo } from "./logo";
import { ACCOUNT_NAV, MAIN_NAV, isActive } from "./nav-config";

const linkClass = (active: boolean) =>
  cn(
    "inline-flex min-h-touch items-center rounded-pill px-4 text-body font-semibold transition-colors",
    active ? "bg-action text-on-action" : "text-ink hover:bg-tint-sage",
  );

/** GEN-14: role-aware top bar with bell, account menu and a mobile menu. */
export function SiteHeader() {
  const pathname = usePathname();
  const { user, role, status, signOut } = useAuth();
  const links = MAIN_NAV[role];

  return (
    <header className="sticky top-0 z-40 bg-page/95 backdrop-blur-sm">
      <div className="mx-auto flex h-18 max-w-content items-center gap-4 px-4 sm:px-6">
        <Logo />

        <nav aria-label="Main" className="hidden flex-1 items-center gap-1 lg:flex">
          {links.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass(isActive(pathname, item.href))}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {status === "loading" ? (
            <Skeleton className="h-touch w-28 rounded-pill" />
          ) : user ? (
            <>
              {user.mustChangePassword ? null : <NotificationBell />}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="secondary" className="rounded-pill" aria-label={`Account menu for ${user.name}`}>
                    <UserIcon aria-hidden />
                    <span className="hidden max-w-32 truncate sm:inline">{user.name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 p-2">
                  <DropdownMenuLabel className="flex flex-col px-3">
                    <span className="truncate font-semibold text-ink">{user.name}</span>
                    <span className="truncate text-caption font-normal text-ink-muted">{user.email}</span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {ACCOUNT_NAV.map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link href={item.href}>{item.label}</Link>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => void signOut()}>Log out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" className="hidden sm:inline-flex">
                <Link href={`/login?next=${encodeURIComponent(pathname)}`}>Log in</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Create account</Link>
              </Button>
            </>
          )}

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <MenuIcon className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(20rem,85vw)] bg-page p-4">
              <SheetHeader className="p-0">
                <SheetTitle className="text-lead font-bold text-ink">Menu</SheetTitle>
              </SheetHeader>
              <nav aria-label="Mobile" className="flex flex-col gap-1">
                {links.map((item) => (
                  <SheetClose asChild key={item.href}>
                    <Link href={item.href} className={linkClass(isActive(pathname, item.href))}>
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}
                {user ? (
                  ACCOUNT_NAV.map((item) => (
                    <SheetClose asChild key={item.href}>
                      <Link href={item.href} className={linkClass(isActive(pathname, item.href))}>
                        {item.label}
                      </Link>
                    </SheetClose>
                  ))
                ) : (
                  <SheetClose asChild>
                    <Link href={`/login?next=${encodeURIComponent(pathname)}`} className={linkClass(false)}>
                      Log in
                    </Link>
                  </SheetClose>
                )}
              </nav>
              {user ? (
                <Button variant="secondary" className="mt-auto" onClick={() => void signOut()}>
                  Log out
                </Button>
              ) : null}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
