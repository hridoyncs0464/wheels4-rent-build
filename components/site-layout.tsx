import type { ReactNode } from "react";
import { CircleUser, Compass, House, ReceiptText } from "lucide-react";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, type PublicNavKey } from "@/components/site-header";

function navItems(active?: PublicNavKey) {
  return [
    { href: "/", label: "Home", icon: House, active: active === "home" },
    { href: "/explore", label: "Explore", icon: Compass, active: active === "explore" },
    { href: "/bookings", label: "Bookings", icon: ReceiptText, active: active === "bookings" },
    { href: "/profile", label: "Profile", icon: CircleUser, active: active === "profile" },
  ];
}

export function SiteLayout({
  active,
  footer = true,
  children,
}: {
  active?: PublicNavKey;
  footer?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <SiteHeader active={active} />
      <div className="flex-1 pb-28 md:pb-0">{children}</div>
      {footer && <SiteFooter />}
      <MobileBottomNav items={navItems(active)} label="Primary navigation" />
    </div>
  );
}
