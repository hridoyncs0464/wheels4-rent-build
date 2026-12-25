import type { UserProfile, UserRole } from "@/lib/types";

export function isAccountActive(profile: UserProfile | null | undefined): boolean {
  return Boolean(profile && profile.status === "active");
}

export function hasRole(
  profile: UserProfile | null | undefined,
  allowedRoles: UserRole[],
): boolean {
  return Boolean(
    profile &&
      isAccountActive(profile) &&
      allowedRoles.includes(profile.role),
  );
}

export function canAccessAdmin(profile: UserProfile | null | undefined): boolean {
  return hasRole(profile, ["admin"]);
}

export function canAccessOwner(profile: UserProfile | null | undefined): boolean {
  return hasRole(profile, ["owner"]);
}

export function canAccessRenter(profile: UserProfile | null | undefined): boolean {
  return hasRole(profile, ["renter"]);
}
