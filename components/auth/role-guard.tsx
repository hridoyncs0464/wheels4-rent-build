"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { getDashboardPathForRole } from "@/lib/roles";
import type { UserRole } from "@/lib/types";

export function RoleGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: ReactNode;
}) {
  const router = useRouter();
  const { firebaseUser, profile, loading, suspended, profileMissing, signOutUser } =
    useAuth();

  useEffect(() => {
    if (loading) return;
    if (!firebaseUser) {
      router.replace("/signin");
      return;
    }
    if (profileMissing) {
      router.replace("/signin");
      return;
    }
    if (profile && !suspended && !allowedRoles.includes(profile.role)) {
      router.replace(getDashboardPathForRole(profile.role));
    }
  }, [
    loading,
    firebaseUser,
    profile,
    suspended,
    profileMissing,
    allowedRoles,
    router,
  ]);

  if (loading) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-4 px-5 py-10">
        <div className="h-8 w-48 animate-pulse rounded-field bg-card" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-card bg-card shadow-card" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-card bg-card shadow-card" />
      </div>
    );
  }

  if (!firebaseUser || profileMissing) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 px-5 text-center">
        <p className="text-body-md text-navy">Redirecting to sign in...</p>
        <Link
          href="/signin"
          className="rounded-full bg-lime px-5 py-2.5 text-label-sm font-semibold text-on-lime"
        >
          Go to sign in
        </Link>
      </div>
    );
  }

  if (suspended) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-5 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-error-container text-on-error-container">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </span>
        <h1 className="font-display text-headline-md font-bold text-navy">
          Account suspended
        </h1>
        <p className="text-body-sm text-muted">
          Your Wheels4Rent account is currently suspended. Contact support for assistance.
        </p>
        <button
          type="button"
          onClick={() => void signOutUser()}
          className="rounded-full bg-navy px-5 py-2.5 text-label-sm font-semibold text-on-navy"
        >
          Sign out
        </button>
      </div>
    );
  }

  if (!profile || !allowedRoles.includes(profile.role)) {
    return null;
  }

  return <>{children}</>;
}
