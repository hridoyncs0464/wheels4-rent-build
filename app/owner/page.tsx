import type { Metadata } from "next";
import Link from "next/link";
import { Car, Inbox, LayoutDashboard, Plus, Wallet } from "lucide-react";
import { EarningsChart } from "@/components/charts/earnings-chart";
import { DashboardShell } from "@/components/dashboard-shell";
import { OwnerFleet } from "@/components/owner-fleet";
import { OwnerRequests } from "@/components/owner-requests";
import { StatCard } from "@/components/stat-card";
import { getOwnerDashboardData } from "@/lib/db-queries";
import { formatBDT, pluralize } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner host overview",
  description:
    "Host dashboard for Wheels4Rent owners: monthly earnings, pending payouts, incoming booking requests and your approved fleet.",
};

const NAV_ITEMS = [
  { href: "/owner", label: "Overview", icon: LayoutDashboard, active: true },
  { href: "/owner#vehicles", label: "Vehicles", icon: Car },
  { href: "/owner#requests", label: "Requests", icon: Inbox },
  { href: "/owner#earnings", label: "Earnings", icon: Wallet },
];

export default async function OwnerDashboardPage() {
  const {
    owner,
    vehicles: ownerVehicles,
    requests,
    stats,
    earnings,
  } = await getOwnerDashboardData();
  const pendingRequestCount = requests.filter((r) => !r.decision).length;

  return (
    <DashboardShell role="Owner" navLabel="Owner dashboard navigation" items={NAV_ITEMS}>
      <section className="flex items-center justify-between gap-3 pt-1">
        <div className="min-w-0">
          <h1 className="font-display text-headline-lg font-bold text-navy">Host overview</h1>
          <p className="text-body-sm tabular-nums text-navy-muted">
            {stats.activeVehicles} active listings · {stats.netSharePct}% net share
          </p>
        </div>
        <Link
          href="/owner#vehicles"
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-lime px-3.5 py-2 text-label-sm font-semibold text-on-lime transition-colors duration-150 hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
        >
          <Plus className="size-4" aria-hidden="true" />
          Add vehicle
        </Link>
      </section>

      <section
        aria-label="Owner earnings and fleet metrics"
        className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4"
      >
        <StatCard
          tone="dark"
          label="Net earnings"
          value={formatBDT(stats.netEarnings)}
          hint={`After ${stats.commissionPct}% fee`}
          hintTone="lime"
        />
        <StatCard
          label="Pending payout"
          value={formatBDT(stats.pendingPayout)}
          hint="Next cycle Friday"
        />
        <StatCard
          label="Pending requests"
          value={String(pendingRequestCount)}
          hint="Awaiting approval"
        />
        <StatCard
          label="Active vehicles"
          value={String(ownerVehicles.length)}
          hint="All approved"
          hintTone="success"
        />
      </section>

      <section
        id="earnings"
        aria-labelledby="owner-chart-heading"
        className="flex scroll-mt-24 flex-col gap-3 rounded-card bg-card p-4 shadow-card"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2
              id="owner-chart-heading"
              className="font-display text-title-md font-semibold text-navy"
            >
              Monthly earnings
            </h2>
            <p className="text-body-sm tabular-nums text-muted">Jul – Dec 2026 (BDT)</p>
          </div>
          <span className="shrink-0 rounded-full bg-lime-soft px-2.5 py-1 text-label-sm font-medium tabular-nums text-navy">
            +{stats.momChangePct}% MoM
          </span>
        </div>
        <EarningsChart data={earnings} />
        <p className="border-t border-border-subtle pt-3 text-body-sm tabular-nums text-muted">
          December net earnings {formatBDT(earnings[earnings.length - 1].amount)} from{" "}
          {pluralize(stats.activeVehicles, "active listing")}. Commission is 15% of each
          completed booking.
        </p>
      </section>

      <OwnerRequests requests={requests} />

      <OwnerFleet vehicles={ownerVehicles} ownerName={owner.name} />
    </DashboardShell>
  );
}
