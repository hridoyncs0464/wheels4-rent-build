import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  CircleUser,
  LayoutDashboard,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { PayCountdown } from "@/components/pay-countdown";
import { StatCard } from "@/components/stat-card";
import { RENTER, RENTER_STATS } from "@/lib/data";
import { getBookingsAndPayments } from "@/lib/db-queries";
import { formatBDT, formatRange } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Renter overview",
  description:
    "Your Wheels4Rent renter dashboard: active trips, payments awaiting action, licence status and recent payments.",
};

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, active: true },
  { href: "/bookings", label: "Bookings", icon: ReceiptText },
  { href: "/dashboard#payments", label: "Payments", icon: Wallet },
  { href: "/profile", label: "Profile", icon: CircleUser },
];

export default async function RenterDashboardPage() {
  const { bookings, payments, vehicles } = await getBookingsAndPayments();
  const approved = bookings.find((booking) => booking.status === "approved");
  const approvedVehicle = approved
    ? vehicles.find((v) => v.id === approved.vehicleId)
    : undefined;
  const paidTrips = bookings.filter((b) => b.status === "paid").length;
  const approvedTrips = bookings.filter((b) => b.status === "approved").length;
  const activeTrips = paidTrips + approvedTrips;
  const totalSpent = payments.reduce((sum, p) => sum + p.amount, 0) || RENTER_STATS.totalSpent;

  return (
    <DashboardShell role="Renter" navLabel="Renter dashboard navigation" items={NAV_ITEMS}>
      <section className="flex flex-col gap-1 pt-1">
        <h1 className="font-display text-headline-lg font-bold text-navy">
          Welcome back, {RENTER.firstName}
        </h1>
        <p className="text-body-sm tabular-nums text-navy-muted">
          {RENTER_STATS.approvedTrips} approved trip awaiting payment · Licence verified
        </p>
      </section>

      <section aria-label="Renter metrics" className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        <StatCard
          label="Active trips"
          value={String(activeTrips)}
          hint={`${paidTrips} paid · ${approvedTrips} approved`}
          hintTone="success"
        />
        <StatCard
          label="Total spent"
          value={formatBDT(totalSpent)}
          hint={`Across ${bookings.length} trips`}
        />
        <StatCard
          label="Licence status"
          value={RENTER.licence.status}
          valueSize="lg"
          hint={RENTER.licence.number}
        />
        <StatCard
          label="Reviews given"
          value={String(RENTER_STATS.reviewsGiven)}
          hint={`${RENTER_STATS.pendingReviews} pending review`}
        />
      </section>

      <div className="grid gap-3 lg:grid-cols-5">
        {approved && approvedVehicle ? (
          <article className="flex flex-col gap-3 rounded-card bg-card p-4 text-on-card shadow-card lg:col-span-3">
            <div className="flex items-center justify-between gap-2">
              <PayCountdown initialSeconds={approved.expiresInSeconds ?? 0} />
              <span className="shrink-0 text-label-sm font-medium tabular-nums text-muted">
                #{approved.id}
              </span>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-field bg-page">
                <Image
                  src={approvedVehicle.image}
                  alt={approvedVehicle.imageAlt}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-title-md font-semibold text-navy">
                  {approvedVehicle.title}
                </h2>
                <p className="text-body-sm tabular-nums text-muted">
                  {formatRange(approved.start, approved.end)} · {formatBDT(approved.total)}
                </p>
              </div>
            </div>

            <Link
              href={`/checkout/${approved.vehicleId}?start=${approved.start}&end=${approved.end}&booking=${approved.id}`}
              className="inline-flex w-full items-center justify-center rounded-full bg-lime px-4 py-3 text-label-sm font-semibold tabular-nums text-on-lime transition-colors duration-150 hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              Pay {formatBDT(approved.total)} via SSLCommerz
            </Link>
          </article>
        ) : null}

        <section
          id="payments"
          aria-labelledby="recent-payments-heading"
          className="flex scroll-mt-24 flex-col gap-2 rounded-card bg-card p-4 shadow-card lg:col-span-2"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="recent-payments-heading"
              className="font-display text-title-md font-semibold text-navy"
            >
              Recent payments
            </h2>
            <Link
              href="/bookings"
              className="rounded-sm text-label-sm font-medium text-navy underline underline-offset-4 hover:text-navy-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
            >
              All
            </Link>
          </div>

          {payments.map((payment) => (
            <div
              key={payment.id}
              className="flex items-center justify-between gap-3 border-t border-border-subtle py-2"
            >
              <div className="min-w-0">
                <p className="text-label-lg font-semibold text-navy">{payment.vehicle}</p>
                <p className="text-body-sm tabular-nums text-muted">
                  {payment.date} · SSLCommerz VALID
                </p>
              </div>
              <span className="shrink-0 font-display text-title-md font-semibold tabular-nums text-navy">
                {formatBDT(payment.amount)}
              </span>
            </div>
          ))}
        </section>
      </div>

      <article className="flex flex-col gap-4 rounded-card bg-navy p-6 text-on-navy shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-title-lg font-semibold text-on-navy">
            List your own bike or car
          </h2>
          <p className="max-w-lg text-pretty text-body-sm text-navy-soft">
            Apply to become a verified owner and earn 85% on every completed booking.
          </p>
        </div>
        <Link
          href="/owner"
          className="inline-flex w-fit shrink-0 items-center justify-center rounded-full bg-lime px-5 py-2.5 text-label-sm font-semibold text-on-lime transition-colors duration-150 hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
        >
          Become an owner
        </Link>
      </article>
    </DashboardShell>
  );
}
