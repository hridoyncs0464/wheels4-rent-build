import type { UserRole } from "@/lib/types";

export const ALL_ROLES: readonly UserRole[] = ["admin", "owner", "renter"] as const;
export const PUBLIC_REGISTRATION_ROLES: readonly ("owner" | "renter")[] = [
  "owner",
  "renter",
] as const;

export function isValidRole(value: unknown): value is UserRole {
  return value === "admin" || value === "owner" || value === "renter";
}

export function isPublicRole(value: unknown): value is "owner" | "renter" {
  return value === "owner" || value === "renter";
}

export function getDashboardPathForRole(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin/dashboard";
    case "owner":
      return "/owner/dashboard";
    case "renter":
    default:
      return "/renter/dashboard";
  }
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case "admin":
      return "Admin";
    case "owner":
      return "Vehicle Owner";
    case "renter":
    default:
      return "Renter";
  }
}
