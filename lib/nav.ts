import {
  BadgeCheck,
  CalendarCheck,
  Car,
  Compass,
  Heart,
  Inbox,
  LayoutDashboard,
  ReceiptText,
  Users,
  Wallet,
} from "lucide-react";
import type { DashboardNavItem } from "@/components/dashboard-shell";

export function getAdminNav(active: "dashboard" | "users" | "vehicles" | "bookings"): DashboardNavItem[] {
  return [
    { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard, active: active === "dashboard" },
    { href: "/admin/users", label: "Users", icon: Users, active: active === "users" },
    { href: "/admin/vehicles", label: "Vehicles", icon: BadgeCheck, active: active === "vehicles" },
    { href: "/admin/bookings", label: "Bookings", icon: ReceiptText, active: active === "bookings" },
  ];
}

export function getOwnerNav(active: "dashboard" | "vehicles" | "bookings" | "earnings"): DashboardNavItem[] {
  return [
    { href: "/owner/dashboard", label: "Overview", icon: LayoutDashboard, active: active === "dashboard" },
    { href: "/owner/vehicles", label: "My Vehicles", icon: Car, active: active === "vehicles" },
    { href: "/owner/bookings", label: "Requests", icon: Inbox, active: active === "bookings" },
    { href: "/owner/earnings", label: "Earnings", icon: Wallet, active: active === "earnings" },
  ];
}

export function getRenterNav(active: "dashboard" | "explore" | "bookings" | "wishlist"): DashboardNavItem[] {
  return [
    { href: "/renter/dashboard", label: "Overview", icon: LayoutDashboard, active: active === "dashboard" },
    { href: "/renter/explore", label: "Explore", icon: Compass, active: active === "explore" },
    { href: "/renter/bookings", label: "Bookings", icon: CalendarCheck, active: active === "bookings" },
    { href: "/renter/wishlist", label: "Wishlist", icon: Heart, active: active === "wishlist" },
  ];
}
