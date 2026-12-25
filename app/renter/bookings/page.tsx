"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { useAuth } from "@/lib/auth";
import {
  createReviewDoc,
  listRenterBookings,
  recordBookingPayment,
  updateBookingWorkflow,
} from "@/lib/firestore";
import { formatBDT, formatRange } from "@/lib/format";
import { getRenterNav } from "@/lib/nav";
import type { BookingDoc } from "@/lib/types";

export default function RenterBookingsPage() {
  const { profile } = useAuth();
  const [bookings, setBookings] = useState<BookingDoc[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const loadBookings = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const list = await listRenterBookings(profile.uid);
      setBookings(list);
    } finally {
      setLoading(false);
    }
  }, [profile]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  async function handlePay(booking: BookingDoc) {
    setToast("");
    try {
      await recordBookingPayment({
        bookingId: booking.id,
        paymentMethod: "SSLCommerz",
        tranId: `SSLC-${booking.id.slice(0, 6).toUpperCase()}`,
      });
      setToast(`Payment confirmed for ${booking.vehicleTitle}. Rental is now active.`);
      await loadBookings();
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Payment failed.");
    }
  }

  async function handleCancel(booking: BookingDoc) {
    setToast("");
    try {
      await updateBookingWorkflow({
        bookingId: booking.id,
        bookingStatus: "cancelled",
      });
      setToast(`Cancelled booking for ${booking.vehicleTitle}.`);
      await loadBookings();
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Could not cancel booking.");
    }
  }

  async function handleReviewSubmit(event: FormEvent, booking: BookingDoc) {
    event.preventDefault();
    if (!profile) return;
    try {
      await createReviewDoc({
        bookingId: booking.id,
        vehicleId: booking.vehicleId,
        renterId: profile.uid,
        renterName: profile.fullName,
        ownerId: booking.ownerId,
        rating,
        comment: comment.trim(),
      });
      setReviewingId(null);
      setComment("");
      setToast("Review submitted. Thank you!");
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Failed to submit review.");
    }
  }

  const filtered = bookings.filter((b) =>
    filter === "all" ? true : b.bookingStatus === filter,
  );

  return (
    <RoleGuard allowedRoles={["renter"]}>
      <DashboardShell
        role="Renter"
        navLabel="Renter dashboard navigation"
        items={getRenterNav("bookings")}
      >
        <section className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div>
            <h1 className="font-display text-headline-lg font-bold text-navy">My bookings</h1>
            <p className="text-body-sm text-navy-muted">
              Track requests, complete payment for approved rides, or cancel eligible bookings.
            </p>
          </div>
          <Link
            href="/renter/explore"
            className="rounded-full bg-lime px-4 py-2 text-label-sm font-semibold text-on-lime"
          >
            Book another ride
          </Link>
        </section>

        {toast ? (
          <p role="status" className="rounded-field bg-success-container px-4 py-2.5 text-body-sm text-on-success-container">
            {toast}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {["all", "pending", "approved", "active", "completed", "cancelled"].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full px-3.5 py-1.5 text-label-sm font-semibold capitalize ${
                filter === key
                  ? "bg-navy text-on-navy"
                  : "bg-card text-navy shadow-card hover:bg-lime-soft"
              }`}
            >
              {key}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="h-40 animate-pulse rounded-card bg-card shadow-card" />
        ) : filtered.length === 0 ? (
          <section className="rounded-card bg-card p-6 text-center shadow-card">
            <p className="text-body-md text-muted">No bookings found for this filter.</p>
          </section>
        ) : (
          <ul className="flex flex-col gap-3">
            {filtered.map((booking) => (
              <li
                key={booking.id}
                className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-title-md font-semibold text-navy">
                      {booking.vehicleTitle}
                    </h2>
                    <p className="text-body-sm tabular-nums text-muted">
                      {formatRange(booking.pickupDate, booking.returnDate)} ·{" "}
                      {booking.totalDays} days · {formatBDT(booking.totalAmount)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-page px-3 py-1 text-label-sm font-semibold capitalize text-navy">
                      {booking.bookingStatus}
                    </span>
                    <span className="rounded-full bg-navy-soft px-3 py-1 text-label-sm font-medium capitalize text-navy">
                      {booking.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-3">
                  {booking.bookingStatus === "approved" && booking.paymentStatus === "unpaid" ? (
                    <button
                      type="button"
                      onClick={() => void handlePay(booking)}
                      className="rounded-full bg-lime px-4 py-2 text-label-sm font-semibold text-on-lime hover:bg-lime-hover"
                    >
                      Pay {formatBDT(booking.totalAmount)} now
                    </button>
                  ) : null}

                  {(booking.bookingStatus === "pending" ||
                    booking.bookingStatus === "approved") ? (
                    <button
                      type="button"
                      onClick={() => void handleCancel(booking)}
                      className="rounded-full border border-border-subtle bg-page px-4 py-2 text-label-sm font-semibold text-error-text hover:bg-error-container"
                    >
                      Cancel booking
                    </button>
                  ) : null}

                  {booking.bookingStatus === "completed" ? (
                    <button
                      type="button"
                      onClick={() => setReviewingId(booking.id)}
                      className="rounded-full bg-navy px-4 py-2 text-label-sm font-semibold text-on-navy"
                    >
                      Leave a review
                    </button>
                  ) : null}
                </div>

                {reviewingId === booking.id ? (
                  <form
                    onSubmit={(e) => void handleReviewSubmit(e, booking)}
                    className="flex flex-col gap-2 rounded-field bg-page p-3"
                  >
                    <label className="text-label-sm font-medium text-navy">
                      Rating (1-5)
                      <input
                        type="number"
                        min={1}
                        max={5}
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                        className="mt-1 w-24 rounded-field border border-border-subtle bg-card px-2 py-1"
                      />
                    </label>
                    <textarea
                      required
                      placeholder="Share how your ride went..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="rounded-field border border-border-subtle bg-card p-2 text-body-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="rounded-full bg-lime px-4 py-1.5 text-label-sm font-semibold text-on-lime"
                      >
                        Submit review
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewingId(null)}
                        className="rounded-full bg-card px-4 py-1.5 text-label-sm font-semibold text-navy"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
