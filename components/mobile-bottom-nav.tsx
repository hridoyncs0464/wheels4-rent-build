import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MobileNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  active?: boolean;
}

export function MobileBottomNav({
  items,
  label,
}: {
  items: MobileNavItem[];
  label: string;
}) {
  return (
    <nav
      aria-label={label}
      className="bottom-safe fixed left-1/2 z-40 w-[calc(100%-2.5rem)] max-w-md -translate-x-1/2 md:hidden"
    >
      <ul className="grid grid-cols-4 gap-1 rounded-full bg-navy p-2 text-on-navy shadow-nav">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.label}>
              <Link
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 rounded-full px-0.5 py-2 text-label-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-navy max-[359px]:text-[11px]",
                  item.active
                    ? "bg-lime text-on-lime"
                    : "text-navy-soft hover:bg-navy-muted hover:text-lime",
                )}
              >
                <Icon
                  className="size-5"
                  strokeWidth={item.active ? 2.2 : 1.9}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
