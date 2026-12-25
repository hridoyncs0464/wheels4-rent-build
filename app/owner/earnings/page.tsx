"use client";

import { useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatCard } from "@/components/stat-card";
import { useAuth } from "@/lib/auth";
import { listOwnerBookings, listOwnerTransactions } from "@/lib/firestore";
import { formatBDT } from "@/lib/format";
import { getOwnerNav } from "@/lib/nav";
import type { BookingDoc, TransactionDoc } from "@/lib/types";

export default function OwnerEarningsPage() {
  const { profile } = useAuth();
  const [transactions, setTransactions] = useState<TransactionDoc[]>([]);
  const [bookings, setBookings] = useState<BookingDoc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    setLoading(true);
    Promise.all([
      listOwnerTransactions(profile.uid),
      listOwnerBookings(profile.uid),
    ])
      .then(([t, b]) => {
        setTransactions(t);
        setBookings(b);
      })
      .finally(() => setLoading(false));
  }, [profile]);

  const completedNet = transactions
    .filter((t) => t.status === "completed")
    .reduce((sum, t) => sum + t.ownerNetAmount, 0);

  const pendingPayments = bookings
    .filter((b) => b.bookingStatus === "approved" && b.paymentStatus === "unpaid")
    .reduce((sum, b) => sum + Math.round(b.totalAmount * 0.85), 0);

  return (
    <RoleGuard allowedRoles={["owner"]}>
      <DashboardShell
        role="Owner"
        navLabel="Owner dashboard navigation"
        items={getOwnerNav("earnings")}
      >
        <section className="pt-1">
          <h1 className="font-display text-headline-lg font-bold text-navy">Earnings</h1>
          <p className="text-body-sm text-navy-muted">
            Individual booking payments, completed payouts, and pending renter payments.
          </p>
        </section>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          <StatCard
            tone="dark"
            label="Completed net earnings"
            value={formatBDT(completedNet)}
            hint="After platform fee"
            hintTone="lime"
          />
          <StatCard
            label="Pending renter payments"
            value={formatBDT(pendingPayments)}
            hint="Approved & awaiting payment"
          />
          <StatCard
            label="Transactions"
            value={String(transactions.length)}
            hint="Paid bookings"
          />
        </section>

        <section className="rounded-card bg-card p-4 shadow-card">
          <h2 className="font-display text-title-md font-semibold text-navy">
            Payment history
          </h2>
          {loading ? (
            <div className="mt-3 h-24 animate-pulse rounded-field bg-page" />
          ) : transactions.length === 0 ? (
            <p className="mt-2 text-body-sm text-muted">
              No completed payments recorded yet.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-border-subtle">
              {transactions.map((tx) => (
                <li key={tx.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-label-lg font-semibold text-navy">
                      {tx.vehicleTitle}
                    </p>
                    <p className="text-body-sm text-muted">
                      Tran ID {tx.tranId} · Gross {formatBDT(tx.amount)} · Fee{" "}
                      {formatBDT(tx.commissionAmount)}
                    </p>
                  </div>
                  <span className="font-display text-title-md font-bold tabular-nums text-navy">
                    +{formatBDT(tx.ownerNetAmount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </DashboardShell>
    </RoleGuard>
  );
}
