"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { HeartOff } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { useAuth } from "@/lib/auth";
import {
  listApprovedVehicles,
  listRenterFavorites,
  toggleFavorite,
} from "@/lib/firestore";
import { formatBDT } from "@/lib/format";
import { getRenterNav } from "@/lib/nav";
import type { VehicleDoc } from "@/lib/types";

export default function RenterWishlistPage() {
  const { profile } = useAuth();
  const [vehicles, setVehicles] = useState<VehicleDoc[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const [favs, approved] = await Promise.all([
        listRenterFavorites(profile.uid),
        listApprovedVehicles(),
      ]);
      const favIds = new Set(favs.map((f) => f.vehicleId));
      setVehicles(approved.filter((v) => favIds.has(v.id)));
    } finally {
      setLoading(false);
    }
  }, [profile]);

  useEffect(() => {
    void loadWishlist();
  }, [loadWishlist]);

  async function handleRemove(vehicleId: string) {
    if (!profile) return;
    await toggleFavorite(profile.uid, vehicleId);
    setVehicles((prev) => prev.filter((v) => v.id !== vehicleId));
  }

  return (
    <RoleGuard allowedRoles={["renter"]}>
      <DashboardShell
        role="Renter"
        navLabel="Renter dashboard navigation"
        items={getRenterNav("wishlist")}
      >
        <section className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div>
            <h1 className="font-display text-headline-lg font-bold text-navy">Wishlist</h1>
            <p className="text-body-sm text-navy-muted">
              Vehicles you saved for upcoming trips.
            </p>
          </div>
          <Link
            href="/renter/explore"
            className="rounded-full bg-lime px-4 py-2 text-label-sm font-semibold text-on-lime"
          >
            Explore more
          </Link>
        </section>

        {loading ? (
          <div className="h-40 animate-pulse rounded-card bg-card shadow-card" />
        ) : vehicles.length === 0 ? (
          <section className="rounded-card bg-card p-6 text-center shadow-card">
            <p className="text-body-md text-muted">
              Your wishlist is empty. Save vehicles from Explore to see them here.
            </p>
          </section>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((vehicle) => (
              <article
                key={vehicle.id}
                className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card"
              >
                <img
                  src={vehicle.images?.[0] || "/images/vehicle-axio.png"}
                  alt={vehicle.title}
                  className="h-40 w-full rounded-field object-cover"
                />
                <div className="flex-1">
                  <h2 className="font-display text-title-md font-semibold text-navy">
                    {vehicle.title}
                  </h2>
                  <p className="text-body-sm text-muted">
                    {vehicle.area}, {vehicle.city} · {formatBDT(vehicle.dailyPrice)} / day
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/vehicles/${vehicle.id}`}
                    className="flex-1 rounded-full bg-lime px-4 py-2 text-center text-label-sm font-semibold text-on-lime"
                  >
                    View &amp; book
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleRemove(vehicle.id)}
                    aria-label={`Remove ${vehicle.title} from wishlist`}
                    className="inline-flex size-9 items-center justify-center rounded-full border border-border-subtle text-navy hover:bg-error-container"
                  >
                    <HeartOff className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
