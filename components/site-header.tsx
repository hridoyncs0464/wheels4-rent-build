import Link from "next/link";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

export type PublicNavKey = "home" | "explore" | "bookings" | "profile";

const NAV_LINKS = [
  { key: "home", href: "/", label: "Home" },
  { key: "explore", href: "/explore", label: "Explore" },
  { key: "bookings", href: "/bookings", label: "Bookings" },
] as const;

export function SiteHeader({ active }: { active?: PublicNavKey }) {
  const isAccount = active === "profile";

  return (
    <header className="md:sticky md:top-0 md:z-30 md:border-b md:border-border-subtle/70 md:bg-page/85 md:backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 pb-2 pt-4 md:px-6 md:py-4">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = link.key === active;
            return (
              <Link
                key={link.key}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-label-lg font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page",
                  isActive ? "bg-lime text-on-lime" : "text-navy hover:bg-navy-soft",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href={isAccount ? "/profile" : "/signin"}
          aria-current={isAccount ? "page" : undefined}
          className={cn(
            "inline-flex items-center justify-center rounded-full px-4 py-2 text-label-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page md:px-5 md:py-2.5 md:text-label-lg md:font-semibold",
            isAccount ? "bg-lime text-on-lime" : "bg-navy text-on-navy hover:bg-navy-muted",
          )}
        >
          {isAccount ? "My account" : "Sign in"}
        </Link>
      </div>
    </header>
  );
}
