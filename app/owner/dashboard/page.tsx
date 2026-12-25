"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatCard } from "@/components/stat-card";
import { useAuth } from "@/lib/auth";
import {
  listOwnerBookings,
  listOwnerTransactions,
  listOwnerVehicles,
} from "@/lib/firestore";
import { formatBDT } from "@/lib/format";
import { getOwnerNav } from "@/lib/nav";
import type { BookingDoc, TransactionDoc, VehicleDoc } from "@/lib/types";

export default function OwnerDashboardOverviewPage() {
  const { profile } = useAuth();
  const [vehicles, setVehicles] = useState<VehicleDoc[]>([]);
  const [bookings, setBookings] = useState<BookingDoc[]>([]);
  const [transactions, setTransactions] = useState<TransactionDoc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    let cancelled = false;
    setLoading(true);
    Promise.all([
      listOwnerVehicles(profile.uid),
      listOwnerBookings(profile.uid),
      listOwnerTransactions(profile.uid),
    ])
      .then(([v, b, t]) => {
        if (cancelled) return;
        setVehicles(v);
        setBookings(b);
        setTransactions(t);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [profile]);

  const approvedVehicles = vehicles.filter((v) => v.approvalStatus === "approved").length;
  const pendingVehicles = vehicles.filter((v) => v.approvalStatus === "pending").length;
  const activeRentals = bookings.filter((b) => b.bookingStatus === "active").length;
  const completedRentals = bookings.filter((b) => b.bookingStatus === "completed").length;
  const totalEarnings = transactions
    .filter((t) => t.status === "completed")
    .reduce((sum, t) => sum + t.ownerNetAmount, 0);

  return (
    <RoleGuard allowedRoles={["owner"]}>
      <DashboardShell
        role="Owner"
        navLabel="Owner dashboard navigation"
        items={getOwnerNav("dashboard")}
      >
        <section className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div>
            <h1 className="font-display text-headline-lg font-bold text-navy">
              Host overview
            </h1>
            <p className="text-body-sm text-navy-muted">
              Manage your fleet, incoming booking requests, and rental payouts.
            </p>
          </div>
          <Link
            href="/owner/vehicles"
            className="inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-2.5 text-label-sm font-semibold text-on-lime hover:bg-lime-hover"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add vehicle
          </Link>
        </section>

        <section
          aria-label="Owner metrics"
          className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4"
        >
          <StatCard
            tone="dark"
            label="Total earnings"
            value={formatBDT(totalEarnings)}
            hint="Net after commission"
            hintTone="lime"
          />
          <StatCard
            label="Listed vehicles"
            value={String(vehicles.length)}
            hint={`${approvedVehicles} approved · ${pendingVehicles} pending`}
            hintTone="success"
          />
          <StatCard
            label="Bookings received"
            value={String(bookings.length)}
            hint={`${activeRentals} active · ${completedRentals} completed`}
          />
          <StatCard
            label="Pending requests"
            value={String(bookings.filter((b) => b.bookingStatus === "pending").length)}
            hint="Awaiting your response"
          />
        </section>

        {loading ? (
          <div className="h-40 animate-pulse rounded-card bg-card shadow-card" />
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            <section className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-title-md font-semibold text-navy">
                  Recent booking requests
                </h2>
                <Link
                  href="/owner/bookings"
                  className="text-label-sm font-semibold text-navy underline underline-offset-4"
                >
                  Manage all
                </Link>
              </div>
              {bookings.length === 0 ? (
                <p className="text-body-sm text-muted">No booking requests yet.</p>
              ) : (
                <ul className="divide-y divide-border-subtle">
                  {bookings.slice(0, 4).map((b) => (
                    <li key={b.id} className="flex items-center justify-between gap-2 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-label-lg font-semibold text-navy">
                          {b.vehicleTitle}
                        </p>
                        <p className="text-body-sm text-muted">
                          {b.renterName} · {b.pickupDate} → {b.returnDate}
                        </p>
                      </div>
                      <span className="rounded-full bg-page px-2.5 py-1 text-label-sm font-semibold capitalize text-navy">
                        {b.bookingStatus}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-title-md font-semibold text-navy">
                  Your fleet
                </h2>
                <Link
                  href="/owner/vehicles"
                  className="text-label-sm font-semibold text-navy underline underline-offset-4"
                >
                  Manage fleet
                </Link>
              </div>
              {vehicles.length === 0 ? (
                <p className="text-body-sm text-muted">
                  You have not added any vehicles yet.
                </p>
              ) : (
                <ul className="divide-y divide-border-subtle">
                  {vehicles.slice(0, 4).map((v) => (
                    <li key={v.id} className="flex items-center justify-between gap-2 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-label-lg font-semibold text-navy">
                          {v.title}
                        </p>
                        <p className="text-body-sm text-muted">
                          {v.area}, {v.city} · {formatBDT(v.dailyPrice)} / day
                        </p>
                      </div>
                      <span className="rounded-full bg-page px-2.5 py-1 text-label-sm font-semibold capitalize text-navy">
                        {v.approvalStatus}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
