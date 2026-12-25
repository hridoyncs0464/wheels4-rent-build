"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, LogOut, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/logo";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  active?: boolean;
}

export function DashboardShell({
  role,
  navLabel,
  items,
  children,
}: {
  role: "Renter" | "Owner" | "Admin";
  navLabel: string;
  items: DashboardNavItem[];
  children: ReactNode;
}) {
  const router = useRouter();
  const { profile, signOutUser } = useAuth();

  async function handleSignOut() {
    await signOutUser();
    router.push("/signin");
  }

  return (
    <div className="min-h-dvh bg-page md:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col justify-between bg-navy p-6 text-on-navy md:flex">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <Logo tone="light" />
            <span
              role="status"
              className="inline-flex w-fit items-center gap-1.5 rounded-full bg-lime px-3 py-1 text-label-sm font-medium text-on-lime"
            >
              <span className="size-1.5 rounded-full bg-navy" aria-hidden="true" />
              {role}
            </span>
          </div>

          <nav aria-label={navLabel} className="flex flex-col gap-1.5">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-full px-4 py-3 text-label-lg font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-navy",
                    item.active
                      ? "bg-lime text-on-lime"
                      : "text-navy-soft hover:bg-navy-muted hover:text-on-navy",
                  )}
                >
                  <Icon
                    className="size-5"
                    strokeWidth={item.active ? 2.2 : 1.9}
                    aria-hidden="true"
                  />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-3 rounded-card bg-navy-muted p-4">
          {profile ? (
            <div className="min-w-0">
              <p className="truncate text-label-sm font-semibold text-on-navy">
                {profile.fullName}
              </p>
              <p className="truncate text-[11px] text-navy-soft/80">
                {profile.email}
              </p>
            </div>
          ) : null}
          <ul className="flex flex-col gap-0.5">
            <li>
              <Link
                href="/"
                className="flex items-center justify-between rounded-full px-3 py-1.5 text-label-sm text-navy-soft transition-colors hover:bg-navy hover:text-on-navy"
              >
                Public site
                <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            </li>
            <li>
              <Link
                href="/profile"
                className="flex items-center justify-between rounded-full px-3 py-1.5 text-label-sm text-navy-soft transition-colors hover:bg-navy hover:text-on-navy"
              >
                Profile
                <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center justify-between rounded-full px-3 py-1.5 text-label-sm text-navy-soft transition-colors hover:bg-navy hover:text-on-navy"
              >
                Sign out
                <LogOut className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          </ul>
        </div>
      </aside>

      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 pb-2 pt-4 md:hidden">
        <Logo />
        <span
          role="status"
          className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-1 text-label-sm font-medium text-on-lime"
        >
          <span className="size-1.5 rounded-full bg-navy" aria-hidden="true" />
          {role}
        </span>
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-5 pb-32 pt-2 md:gap-5 md:px-8 md:pb-12 md:pt-8 lg:gap-6 lg:px-10 lg:pb-14 lg:pt-10">
        {children}
      </div>

      <MobileBottomNav items={items} label={navLabel} />
    </div>
  );
}
