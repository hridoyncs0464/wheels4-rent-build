"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Compass, Heart } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatCard } from "@/components/stat-card";
import { useAuth } from "@/lib/auth";
import { listRenterBookings, listRenterFavorites } from "@/lib/firestore";
import { formatBDT, formatRange } from "@/lib/format";
import { getRenterNav } from "@/lib/nav";
import type { BookingDoc } from "@/lib/types";

export default function RenterDashboardPage() {
  const { profile } = useAuth();
  const [bookings, setBookings] = useState<BookingDoc[]>([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!profile) return;
    let cancelled = false;
    setLoadingData(true);

    Promise.all([
      listRenterBookings(profile.uid),
      listRenterFavorites(profile.uid),
    ])
      .then(([b, f]) => {
        if (cancelled) return;
        setBookings(b);
        setWishlistCount(f.length);
      })
      .finally(() => {
        if (!cancelled) setLoadingData(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profile]);

  const totalBookings = bookings.length;
  const upcomingBookings = bookings.filter(
    (b) => b.bookingStatus === "pending" || b.bookingStatus === "approved",
  ).length;
  const activeRentals = bookings.filter((b) => b.bookingStatus === "active").length;
  const completedRentals = bookings.filter(
    (b) => b.bookingStatus === "completed",
  ).length;
  const cancelledBookings = bookings.filter(
    (b) => b.bookingStatus === "cancelled" || b.bookingStatus === "rejected",
  ).length;

  const recentBookings = bookings.slice(0, 5);

  return (
    <RoleGuard allowedRoles={["renter"]}>
      <DashboardShell
        role="Renter"
        navLabel="Renter dashboard navigation"
        items={getRenterNav("dashboard")}
      >
        <section className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div>
            <h1 className="font-display text-headline-lg font-bold text-navy">
              Welcome back{profile?.fullName ? `, ${profile.fullName.split(" ")[0]}` : ""}
            </h1>
            <p className="text-body-sm text-navy-muted">
              Track your bookings, saved rides, and active rentals.
            </p>
          </div>
          <Link
            href="/renter/explore"
            className="inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-2.5 text-label-sm font-semibold text-on-lime transition-colors hover:bg-lime-hover"
          >
            <Compass className="size-4" aria-hidden="true" />
            Explore vehicles
          </Link>
        </section>

        <section
          aria-label="Renter metrics"
          className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-5"
        >
          <StatCard tone="dark" label="Total bookings" value={String(totalBookings)} hint="All time" hintTone="lime" />
          <StatCard label="Upcoming" value={String(upcomingBookings)} hint="Pending & approved" />
          <StatCard label="Active rentals" value={String(activeRentals)} hint="On the road" hintTone="success" />
          <StatCard label="Completed" value={String(completedRentals)} hint="Finished trips" />
          <StatCard label="Cancelled" value={String(cancelledBookings)} hint={`${wishlistCount} in wishlist`} />
        </section>

        <section className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-title-md font-semibold text-navy">
              Recent bookings
            </h2>
            <Link
              href="/renter/bookings"
              className="inline-flex items-center gap-1 text-label-sm font-semibold text-navy underline underline-offset-4"
            >
              View all
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {loadingData ? (
            <div className="h-24 animate-pulse rounded-field bg-page" />
          ) : recentBookings.length === 0 ? (
            <div className="flex flex-col items-start gap-2 rounded-field bg-page p-4">
              <p className="text-body-sm text-muted">
                You have not requested any rides yet.
              </p>
              <Link
                href="/renter/explore"
                className="inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-label-sm font-semibold text-on-lime"
              >
                <CalendarCheck className="size-4" aria-hidden="true" />
                Browse available vehicles
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col divide-y divide-border-subtle">
              {recentBookings.map((booking) => (
                <li
                  key={booking.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="font-display text-title-md font-semibold text-navy">
                      {booking.vehicleTitle}
                    </p>
                    <p className="text-body-sm tabular-nums text-muted">
                      {formatRange(booking.pickupDate, booking.returnDate)} ·{" "}
                      {formatBDT(booking.totalAmount)}
                    </p>
                  </div>
                  <span className="rounded-full bg-page px-3 py-1 text-label-sm font-semibold capitalize text-navy">
                    {booking.bookingStatus}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="flex flex-col gap-3 rounded-card bg-navy p-5 text-on-navy shadow-card sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-title-lg font-semibold text-on-navy">
              Saved wishlist ({wishlistCount})
            </h2>
            <p className="text-body-sm text-navy-soft">
              Quickly revisit your favorite bikes and cars for your next trip.
            </p>
          </div>
          <Link
            href="/renter/wishlist"
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-lime px-5 py-2.5 text-label-sm font-semibold text-on-lime"
          >
            <Heart className="size-4" aria-hidden="true" />
            Open wishlist
          </Link>
        </section>
      </DashboardShell>
    </RoleGuard>
  );
}
