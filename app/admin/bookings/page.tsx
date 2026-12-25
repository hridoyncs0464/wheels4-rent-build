"use client";

import { useCallback, useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { listAllBookings, updateBookingWorkflow } from "@/lib/firestore";
import { formatBDT, formatRange } from "@/lib/format";
import { getAdminNav } from "@/lib/nav";
import type { BookingDoc, BookingWorkflowStatus } from "@/lib/types";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listAllBookings();
      setBookings(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  async function handleUpdate(
    bookingId: string,
    bookingStatus: BookingWorkflowStatus,
    disputeNote?: string,
  ) {
    await updateBookingWorkflow({ bookingId, bookingStatus, disputeNote });
    setToast(`Booking ${bookingId} updated to ${bookingStatus}.`);
    await loadBookings();
  }

  return (
    <RoleGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="Admin"
        navLabel="Admin dashboard navigation"
        items={getAdminNav("bookings")}
      >
        <section className="pt-1">
          <h1 className="font-display text-headline-lg font-bold text-navy">
            Booking management
          </h1>
          <p className="text-body-sm text-navy-muted">
            Monitor all platform bookings, resolve disputes, and manage cancellations.
          </p>
        </section>

        {toast ? (
          <p role="status" className="rounded-field bg-success-container px-4 py-2.5 text-body-sm text-on-success-container">
            {toast}
          </p>
        ) : null}

        {loading ? (
          <div className="h-40 animate-pulse rounded-card bg-card shadow-card" />
        ) : bookings.length === 0 ? (
          <section className="rounded-card bg-card p-6 text-center shadow-card">
            <p className="text-body-md text-muted">No platform bookings yet.</p>
          </section>
        ) : (
          <ul className="flex flex-col gap-3">
            {bookings.map((booking) => (
              <li
                key={booking.id}
                className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h2 className="font-display text-title-md font-semibold text-navy">
                    {booking.vehicleTitle}
                  </h2>
                  <p className="text-body-sm text-muted">
                    Renter: {booking.renterName} · Owner: {booking.ownerName || booking.ownerId}
                  </p>
                  <p className="text-body-sm tabular-nums text-muted">
                    {formatRange(booking.pickupDate, booking.returnDate)} ·{" "}
                    {formatBDT(booking.totalAmount)} · Status:{" "}
                    <span className="font-semibold capitalize text-navy">
                      {booking.bookingStatus}
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {booking.bookingStatus !== "completed" ? (
                    <button
                      type="button"
                      onClick={() =>
                        void handleUpdate(booking.id, "completed", "Resolved by admin")
                      }
                      className="rounded-full bg-lime px-3.5 py-1.5 text-label-sm font-semibold text-on-lime"
                    >
                      Mark completed
                    </button>
                  ) : null}
                  {booking.bookingStatus !== "cancelled" ? (
                    <button
                      type="button"
                      onClick={() =>
                        void handleUpdate(booking.id, "cancelled", "Cancelled by admin")
                      }
                      className="rounded-full border border-border-subtle bg-page px-3.5 py-1.5 text-label-sm font-semibold text-error-text hover:bg-error-container"
                    >
                      Cancel booking
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
