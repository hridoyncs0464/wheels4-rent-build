"use client";

import { useCallback, useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { useAuth } from "@/lib/auth";
import { listOwnerBookings, updateBookingWorkflow } from "@/lib/firestore";
import { formatBDT, formatRange } from "@/lib/format";
import { getOwnerNav } from "@/lib/nav";
import type { BookingDoc, BookingWorkflowStatus } from "@/lib/types";

export default function OwnerBookingsPage() {
  const { profile } = useAuth();
  const [bookings, setBookings] = useState<BookingDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const loadBookings = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const list = await listOwnerBookings(profile.uid);
      setBookings(list);
    } finally {
      setLoading(false);
    }
  }, [profile]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  async function setStatus(bookingId: string, bookingStatus: BookingWorkflowStatus) {
    setToast("");
    try {
      await updateBookingWorkflow({ bookingId, bookingStatus });
      setToast(`Booking updated to ${bookingStatus}.`);
      await loadBookings();
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Failed to update booking.");
    }
  }

  return (
    <RoleGuard allowedRoles={["owner"]}>
      <DashboardShell
        role="Owner"
        navLabel="Owner dashboard navigation"
        items={getOwnerNav("bookings")}
      >
        <section className="pt-1">
          <h1 className="font-display text-headline-lg font-bold text-navy">
            Booking requests
          </h1>
          <p className="text-body-sm text-navy-muted">
            Accept or reject requests, monitor active rentals, and mark trips completed.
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
            <p className="text-body-md text-muted">No booking requests received yet.</p>
          </section>
        ) : (
          <ul className="flex flex-col gap-3">
            {bookings.map((booking) => (
              <li
                key={booking.id}
                className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-title-md font-semibold text-navy">
                      {booking.vehicleTitle}
                    </h2>
                    <p className="text-body-sm text-muted">
                      Renter: {booking.renterName} ({booking.renterEmail} · {booking.renterPhone})
                    </p>
                    <p className="text-body-sm tabular-nums text-muted">
                      {formatRange(booking.pickupDate, booking.returnDate)} ·{" "}
                      {booking.totalDays} days · {formatBDT(booking.totalAmount)}
                    </p>
                  </div>
                  <span className="rounded-full bg-page px-3 py-1 text-label-sm font-semibold capitalize text-navy">
                    {booking.bookingStatus}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-border-subtle pt-3">
                  {booking.bookingStatus === "pending" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => void setStatus(booking.id, "approved")}
                        className="rounded-full bg-lime px-4 py-2 text-label-sm font-semibold text-on-lime hover:bg-lime-hover"
                      >
                        Approve request
                      </button>
                      <button
                        type="button"
                        onClick={() => void setStatus(booking.id, "rejected")}
                        className="rounded-full border border-border-subtle bg-page px-4 py-2 text-label-sm font-semibold text-error-text hover:bg-error-container"
                      >
                        Reject
                      </button>
                    </>
                  ) : null}

                  {booking.bookingStatus === "active" ? (
                    <button
                      type="button"
                      onClick={() => void setStatus(booking.id, "completed")}
                      className="rounded-full bg-navy px-4 py-2 text-label-sm font-semibold text-on-navy"
                    >
                      Mark rental completed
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
