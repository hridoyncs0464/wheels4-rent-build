"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatCard } from "@/components/stat-card";
import {
  getPlatformSettings,
  listAllBookings,
  listAllTransactions,
  listAllUsers,
  listAllVehicles,
  updatePlatformSettings,
} from "@/lib/firestore";
import { formatBDT } from "@/lib/format";
import { getAdminNav } from "@/lib/nav";
import type {
  BookingDoc,
  PlatformSettingsDoc,
  TransactionDoc,
  UserProfile,
  VehicleDoc,
} from "@/lib/types";

export default function AdminDashboardOverviewPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [vehicles, setVehicles] = useState<VehicleDoc[]>([]);
  const [bookings, setBookings] = useState<BookingDoc[]>([]);
  const [transactions, setTransactions] = useState<TransactionDoc[]>([]);
  const [settings, setSettings] = useState<PlatformSettingsDoc>({
    commissionRatePct: 15,
    platformName: "Wheels4Rent",
    supportEmail: "support@wheels4rent.bd",
    payoutCycle: "Weekly · Friday",
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      listAllUsers(),
      listAllVehicles(),
      listAllBookings(),
      listAllTransactions(),
      getPlatformSettings(),
    ])
      .then(([u, v, b, t, s]) => {
        setUsers(u);
        setVehicles(v);
        setBookings(b);
        setTransactions(t);
        setSettings(s);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSaveSettings(event: FormEvent) {
    event.preventDefault();
    setSavingSettings(true);
    setToast("");
    try {
      await updatePlatformSettings({
        commissionRatePct: Number(settings.commissionRatePct),
        platformName: settings.platformName.trim(),
        supportEmail: settings.supportEmail.trim(),
        payoutCycle: settings.payoutCycle.trim(),
      });
      setToast("Platform settings saved to Firestore.");
    } catch {
      setToast("Unable to save settings.");
    } finally {
      setSavingSettings(false);
    }
  }

  const totalOwners = users.filter((u) => u.role === "owner").length;
  const totalRenters = users.filter((u) => u.role === "renter").length;
  const pendingVehicles = vehicles.filter((v) => v.approvalStatus === "pending").length;
  const approvedVehicles = vehicles.filter((v) => v.approvalStatus === "approved").length;
  const rejectedVehicles = vehicles.filter((v) => v.approvalStatus === "rejected").length;
  const activeBookings = bookings.filter((b) => b.bookingStatus === "active").length;
  const completedBookings = bookings.filter((b) => b.bookingStatus === "completed").length;
  const cancelledBookings = bookings.filter(
    (b) => b.bookingStatus === "cancelled" || b.bookingStatus === "rejected",
  ).length;
  const grossRevenue = transactions.reduce((sum, t) => sum + t.amount, 0);
  const platformCommission = transactions.reduce((sum, t) => sum + t.commissionAmount, 0);

  return (
    <RoleGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="Admin"
        navLabel="Admin dashboard navigation"
        items={getAdminNav("dashboard")}
      >
        <section className="pt-1">
          <h1 className="font-display text-headline-lg font-bold text-navy">
            Admin platform overview
          </h1>
          <p className="text-body-sm text-navy-muted">
            Live metrics from Cloud Firestore across users, vehicles, bookings, and revenue.
          </p>
        </section>

        <section
          aria-label="Platform statistics"
          className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4"
        >
          <StatCard
            tone="dark"
            label="Platform revenue"
            value={formatBDT(platformCommission)}
            hint={`GMV ${formatBDT(grossRevenue)}`}
            hintTone="lime"
          />
          <StatCard
            label="Registered users"
            value={String(users.length)}
            hint={`${totalOwners} owners · ${totalRenters} renters`}
          />
          <StatCard
            label="Listed vehicles"
            value={String(vehicles.length)}
            hint={`${pendingVehicles} pending · ${approvedVehicles} approved · ${rejectedVehicles} rejected`}
            hintTone={pendingVehicles > 0 ? "success" : "muted"}
          />
          <StatCard
            label="Total bookings"
            value={String(bookings.length)}
            hint={`${activeBookings} active · ${completedBookings} completed · ${cancelledBookings} cancelled`}
          />
        </section>

        {loading ? (
          <div className="h-40 animate-pulse rounded-card bg-card shadow-card" />
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            <section className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-title-md font-semibold text-navy">
                  Recent user registrations
                </h2>
                <Link
                  href="/admin/users"
                  className="text-label-sm font-semibold text-navy underline underline-offset-4"
                >
                  Manage users
                </Link>
              </div>
              {users.length === 0 ? (
                <p className="text-body-sm text-muted">No users registered yet.</p>
              ) : (
                <ul className="divide-y divide-border-subtle">
                  {users.slice(0, 5).map((u) => (
                    <li key={u.uid} className="flex items-center justify-between gap-2 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-label-lg font-semibold text-navy">
                          {u.fullName}
                        </p>
                        <p className="truncate text-body-sm text-muted">{u.email}</p>
                      </div>
                      <span className="rounded-full bg-page px-2.5 py-1 text-label-sm font-semibold capitalize text-navy">
                        {u.role}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-title-md font-semibold text-navy">
                  Recent booking activities
                </h2>
                <Link
                  href="/admin/bookings"
                  className="text-label-sm font-semibold text-navy underline underline-offset-4"
                >
                  Manage bookings
                </Link>
              </div>
              {bookings.length === 0 ? (
                <p className="text-body-sm text-muted">No bookings yet.</p>
              ) : (
                <ul className="divide-y divide-border-subtle">
                  {bookings.slice(0, 5).map((b) => (
                    <li key={b.id} className="flex items-center justify-between gap-2 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-label-lg font-semibold text-navy">
                          {b.vehicleTitle}
                        </p>
                        <p className="truncate text-body-sm text-muted">
                          {b.renterName} · {formatBDT(b.totalAmount)}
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
          </div>
        )}

        <section
          id="settings"
          className="rounded-card bg-card p-5 shadow-card"
        >
          <h2 className="font-display text-title-md font-semibold text-navy">
            Platform settings
          </h2>
          {toast ? (
            <p role="status" className="mt-2 rounded-field bg-success-container px-3 py-2 text-body-sm text-on-success-container">
              {toast}
            </p>
          ) : null}
          <form onSubmit={handleSaveSettings} className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Platform name
              <input
                value={settings.platformName}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, platformName: e.target.value }))
                }
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Commission rate (%)
              <input
                type="number"
                min={0}
                max={50}
                value={settings.commissionRatePct}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    commissionRatePct: Number(e.target.value),
                  }))
                }
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Support email
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, supportEmail: e.target.value }))
                }
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Payout cycle
              <input
                value={settings.payoutCycle}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, payoutCycle: e.target.value }))
                }
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              />
            </label>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={savingSettings}
                className="rounded-full bg-lime px-5 py-2.5 text-label-sm font-semibold text-on-lime hover:bg-lime-hover disabled:opacity-60"
              >
                {savingSettings ? "Saving..." : "Save settings"}
              </button>
            </div>
          </form>
        </section>
      </DashboardShell>
    </RoleGuard>
  );
}
