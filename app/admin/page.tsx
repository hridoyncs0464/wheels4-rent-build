import type { Metadata } from "next";
import { BadgeCheck, LayoutDashboard, Settings, Wallet } from "lucide-react";
import { AdminApprovals } from "@/components/admin-approvals";
import { RevenueChart } from "@/components/charts/revenue-chart";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatCard } from "@/components/stat-card";
import { PLATFORM } from "@/lib/data";
import { getAdminDashboardData } from "@/lib/db-queries";
import { formatBDT } from "@/lib/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin overview",
  description:
    "Wheels4Rent admin console: gross booking volume, platform commission, moderation queues, owner payouts and commission settings.",
};

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, active: true },
  { href: "/admin#approvals", label: "Approvals", icon: BadgeCheck },
  { href: "/admin#payouts", label: "Payouts", icon: Wallet },
  { href: "/admin#settings", label: "Settings", icon: Settings },
];

function payoutStatusClass(status: string): string {
  if (status === "Paid") return "bg-success-container text-on-success-container";
  if (status === "Processing") return "bg-lime-soft text-navy";
  return "bg-navy-soft text-navy";
}

export default async function AdminDashboardPage() {
  const {
    stats,
    revenue,
    ownerApplications,
    vehicleApprovals,
    refundRequests,
    payouts,
  } = await getAdminDashboardData();

  return (
    <DashboardShell role="Admin" navLabel="Admin dashboard navigation" items={NAV_ITEMS}>
      <section className="flex flex-col gap-1 pt-1">
        <h1 className="font-display text-headline-lg font-bold text-navy">Platform overview</h1>
        <p className="text-body-sm tabular-nums text-navy-muted">
          {stats.commissionRatePct}% commission rate · {stats.pendingApprovals}{" "}
          approvals pending
        </p>
      </section>

      <section
        aria-label="Platform metrics"
        className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4"
      >
        <StatCard
          tone="dark"
          label="Gross volume"
          value={formatBDT(stats.grossVolume)}
          hint={`${stats.paidBookings} paid bookings`}
          hintTone="lime"
        />
        <StatCard
          label={`Commission (${stats.commissionRatePct}%)`}
          value={formatBDT(stats.commission)}
          hint="Platform revenue"
          hintTone="success"
        />
        <StatCard
          label="Pending payouts"
          value={formatBDT(stats.pendingPayouts)}
          hint={`${stats.ownersDue} owners due`}
        />
        <StatCard
          label="Active users"
          value={String(stats.activeUsers)}
          hint={`${stats.owners} owners · ${stats.renters} renters`}
        />
      </section>

      <section
        aria-labelledby="admin-chart-heading"
        className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2
              id="admin-chart-heading"
              className="font-display text-title-md font-semibold text-navy"
            >
              Platform revenue
            </h2>
            <p className="text-body-sm tabular-nums text-muted">
              GMV vs {stats.commissionRatePct}% commission (BDT)
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-label-sm font-medium text-navy">
              <span className="size-2.5 rounded-full bg-navy" aria-hidden="true" />
              GMV
            </span>
            <span className="inline-flex items-center gap-1.5 text-label-sm font-medium text-navy">
              <span className="size-2.5 rounded-full bg-lime" aria-hidden="true" />
              Fee
            </span>
          </div>
        </div>
        <RevenueChart data={revenue} />
        <p className="border-t border-border-subtle pt-3 text-body-sm tabular-nums text-muted">
          December: {formatBDT(revenue[revenue.length - 1].gmv)} GMV and{" "}
          {formatBDT(revenue[revenue.length - 1].fee)} commission revenue.
        </p>
      </section>

      <AdminApprovals
        ownerApplications={ownerApplications}
        vehicleApprovals={vehicleApprovals}
        refundRequests={refundRequests}
      />

      <section
        id="payouts"
        aria-labelledby="payouts-heading"
        className="scroll-mt-24 rounded-card bg-card p-4 shadow-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="payouts-heading" className="font-display text-title-md font-semibold text-navy">
              Recent payouts
            </h2>
            <p className="text-body-sm tabular-nums text-muted">
              {formatBDT(stats.pendingPayouts)} pending across {stats.ownersDue} owners
            </p>
          </div>
          <span className="rounded-full bg-page px-2.5 py-1 text-label-sm font-medium text-navy">
            {PLATFORM.payoutCycle}
          </span>
        </div>

        <ul className="mt-2 flex flex-col">
          {payouts.map((payout) => (
            <li
              key={payout.id}
              className="flex items-center justify-between gap-3 border-t border-border-subtle py-3"
            >
              <div className="min-w-0">
                <p className="text-label-lg font-semibold text-navy">{payout.owner}</p>
                <p className="text-pretty text-body-sm text-muted">{payout.note}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="font-display text-title-md font-semibold tabular-nums text-navy">
                  {formatBDT(payout.amount)}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-label-sm font-medium",
                    payoutStatusClass(payout.status),
                  )}
                >
                  {payout.status}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section
        id="settings"
        aria-labelledby="settings-heading"
        className="scroll-mt-24 rounded-card bg-card p-4 shadow-card"
      >
        <h2 id="settings-heading" className="font-display text-title-md font-semibold text-navy">
          Platform settings
        </h2>
        <p className="mt-0.5 text-body-sm text-muted">
          Read-only in this preview — values come from the server settings collection.
        </p>

        <dl className="mt-3 grid gap-2 sm:grid-cols-2">
          <div className="rounded-field bg-page p-3">
            <dt className="text-label-sm font-medium text-muted">Commission rate</dt>
            <dd className="mt-0.5 font-display text-title-md font-semibold tabular-nums text-navy">
              {stats.commissionRatePct}% of booking total
            </dd>
            <p className="mt-0.5 text-body-sm text-muted">
              Saved on each booking so later rate changes never alter it.
            </p>
          </div>
          <div className="rounded-field bg-page p-3">
            <dt className="text-label-sm font-medium text-muted">Payout cycle</dt>
            <dd className="mt-0.5 font-display text-title-md font-semibold text-navy">
              {PLATFORM.payoutCycle}
            </dd>
            <p className="mt-0.5 text-body-sm text-muted">
              Owners keep 85% of each completed booking after commission.
            </p>
          </div>
          <div className="rounded-field bg-page p-3">
            <dt className="text-label-sm font-medium text-muted">Currency</dt>
            <dd className="mt-0.5 font-display text-title-md font-semibold text-navy">
              {PLATFORM.currency}
            </dd>
            <p className="mt-0.5 text-body-sm text-muted">All prices and payouts are settled in BDT.</p>
          </div>
          <div className="rounded-field bg-page p-3">
            <dt className="text-label-sm font-medium text-muted">Time zone</dt>
            <dd className="mt-0.5 font-display text-title-md font-semibold text-navy">
              {PLATFORM.timezone}
            </dd>
            <p className="mt-0.5 text-body-sm text-muted">
              Booking days, expiry timers and payout cycles use Dhaka time.
            </p>
          </div>
        </dl>
      </section>
    </DashboardShell>
  );
}
