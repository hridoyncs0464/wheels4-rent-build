"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  Ban,
  CalendarCheck,
  CheckCheck,
  CircleCheck,
  Clock,
  Download,
  Hourglass,
  ReceiptText,
  Star,
} from "lucide-react";
import { formatCountdown, useCountdown } from "@/components/pay-countdown";
import { Dialog } from "@/components/ui/dialog";
import {
  getVehicle,
  type Booking,
  type BookingGroup,
  type BookingStatus,
  type Vehicle,
} from "@/lib/data";
import { formatBDT, formatRange } from "@/lib/format";
import { cn } from "@/lib/utils";

type FilterKey = "all" | BookingGroup;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "action", label: "Action needed" },
  { key: "pending", label: "Pending" },
  { key: "completed", label: "Past" },
];

function groupOf(status: BookingStatus): BookingGroup {
  if (status === "approved" || status === "paid") return "action";
  if (status === "pending") return "pending";
  return "completed";
}

const outlineButton =
  "inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-label-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card";

function ApprovedBadge({ initialSeconds }: { initialSeconds: number }) {
  const remaining = useCountdown(initialSeconds);
  const expired = remaining <= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-label-sm font-medium",
        expired ? "bg-error-container text-on-error-container" : "bg-lime text-on-lime",
      )}
    >
      <Clock className="size-4" aria-hidden="true" />
      <span className="tabular-nums">
        {expired ? "Approved · window closed" : `Approved · Pay in ${formatCountdown(remaining)}`}
      </span>
    </span>
  );
}

function downloadReceipt(booking: Booking, vehicle: Vehicle) {
  const lines = [
    "Wheels4Rent — Payment receipt",
    "================================",
    `Booking: #${booking.id}`,
    `Vehicle: ${vehicle.title}`,
    `Location: ${vehicle.area}, ${vehicle.city}`,
    `Dates: ${formatRange(booking.start, booking.end)} (${booking.days} inclusive ${booking.days === 1 ? "day" : "days"})`,
    `Total paid: ${formatBDT(booking.total)}`,
    "Status: PAID · SSLCommerz VALID",
    "",
    "Thank you for riding with Wheels4Rent.",
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `wheels4rent-receipt-${booking.id}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function ReviewForm({
  vehicleTitle,
  onSubmit,
  onCancel,
}: {
  vehicleTitle: string;
  onSubmit: (rating: number, comment: string) => void;
  onCancel: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rating < 1) {
      setError("Choose a star rating first.");
      return;
    }
    onSubmit(rating, comment.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-field bg-page p-3">
      <div>
        <h3 className="font-display text-title-md font-semibold text-navy">Rate your trip</h3>
        <p className="text-body-sm text-muted">How was your ride with {vehicleTitle}?</p>
      </div>

      <div role="group" aria-label="Star rating" className="flex flex-wrap items-center gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={rating >= value}
            aria-label={`${value} star${value === 1 ? "" : "s"}`}
            onClick={() => {
              setRating(value);
              setError("");
            }}
            className="rounded-full p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
          >
            <Star
              className={cn(
                "size-7 transition-colors",
                rating >= value ? "fill-lime text-navy" : "fill-transparent text-border-subtle hover:text-muted",
              )}
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>
        ))}
        <span className="ml-2 text-label-sm font-medium tabular-nums text-muted">
          {rating > 0 ? `${rating}.0 / 5` : "Tap to rate"}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="review-comment" className="text-label-sm font-medium text-navy">
          Comment (optional)
        </label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={3}
          maxLength={400}
          placeholder="Was the car clean? How was the handover?"
          className="w-full rounded-field border border-border-subtle bg-card px-3 py-2 text-body-sm text-navy placeholder:text-muted focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy focus:ring-offset-2 focus:ring-offset-page"
        />
      </div>

      {error ? (
        <p role="alert" className="text-body-sm font-medium text-error-text">
          {error}
        </p>
      ) : null}

      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="flex-1 rounded-full bg-lime px-4 py-2 text-label-sm font-semibold text-on-lime transition-colors hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
        >
          Submit review
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-border-subtle bg-card px-4 py-2 text-label-sm font-semibold text-navy transition-colors hover:bg-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export function BookingsClient({
  bookings,
  requestedBooking,
}: {
  bookings: Booking[];
  requestedBooking: Booking | null;
}) {
  const [items, setItems] = useState<Booking[]>(() =>
    requestedBooking ? [requestedBooking, ...bookings] : bookings,
  );
  const [filter, setFilter] = useState<FilterKey>("all");
  const [confirm, setConfirm] = useState<{ id: string; action: "cancel" | "withdraw" } | null>(null);
  const [reviewFor, setReviewFor] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Record<string, { rating: number; comment: string }>>({});
  const [handoverConfirmed, setHandoverConfirmed] = useState<Record<string, boolean>>({});

  const awaitingPayment = items.filter((item) => item.status === "approved").length;
  const countFor = (key: FilterKey) =>
    key === "all" ? items.length : items.filter((item) => groupOf(item.status) === key).length;
  const visible = items.filter((item) => filter === "all" || groupOf(item.status) === filter);

  const requestStillPending =
    requestedBooking !== null &&
    items.some((item) => item.id === requestedBooking.id && item.status === "pending");
  const requestedVehicle = requestedBooking ? getVehicle(requestedBooking.vehicleId) : undefined;

  function handleConfirm() {
    if (!confirm) return;
    setItems((previous) =>
      previous.map((item) =>
        item.id === confirm.id ? { ...item, status: "cancelled" as const } : item,
      ),
    );
    setConfirm(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-1 pt-1">
        <h1 className="font-display text-headline-lg font-bold text-navy">My bookings</h1>
        <p className="text-body-sm tabular-nums text-navy-muted">
          {items.length} {items.length === 1 ? "trip" : "trips"} ·{" "}
          {awaitingPayment > 0 ? `${awaitingPayment} awaiting payment` : "nothing due"}
        </p>
      </section>

      {requestStillPending && requestedBooking && requestedVehicle ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-card bg-navy p-4 text-on-navy shadow-card"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lime text-on-lime">
            <CalendarCheck className="size-[18px]" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-title-md font-semibold text-on-navy">
              Request sent to {requestedVehicle.owner.name}
            </p>
            <p className="mt-0.5 text-pretty text-body-sm text-navy-soft tabular-nums">
              {requestedVehicle.title} · {formatRange(requestedBooking.start, requestedBooking.end)}{" "}
              · {formatBDT(requestedBooking.total)}. You will pay only after the owner approves.
            </p>
          </div>
        </div>
      ) : null}

      <div
        role="group"
        aria-label="Booking status filter"
        className="flex flex-wrap items-center gap-2"
      >
        {FILTERS.map((option) => (
          <button
            key={option.key}
            type="button"
            onClick={() => setFilter(option.key)}
            aria-pressed={filter === option.key}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-label-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page",
              filter === option.key
                ? "bg-lime text-on-lime"
                : "border border-border-subtle bg-card text-navy hover:bg-lime-soft",
            )}
          >
            <span className="tabular-nums">
              {option.label} ({countFor(option.key)})
            </span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-card bg-card p-8 text-center shadow-card">
          <span className="flex size-12 items-center justify-center rounded-full bg-page text-navy">
            <ReceiptText className="size-6" aria-hidden="true" />
          </span>
          <h2 className="font-display text-title-lg font-semibold text-navy">
            {filter === "all" ? "No bookings yet" : "Nothing in this view"}
          </h2>
          <p className="max-w-sm text-pretty text-body-md text-muted">
            {filter === "all"
              ? "When you request a ride it will show up here with its live status."
              : "Try another filter to see your other trips."}
          </p>
          {filter === "all" ? (
            <Link
              href="/explore"
              className="mt-1 inline-flex items-center justify-center rounded-full bg-lime px-5 py-2.5 text-label-lg font-semibold text-on-lime hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
            >
              Explore vehicles
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="mt-1 inline-flex items-center justify-center rounded-full bg-lime px-5 py-2.5 text-label-lg font-semibold text-on-lime hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
            >
              Show all bookings
            </button>
          )}
        </div>
      ) : (
        <section aria-label="Booking requests and trips" className="grid gap-4 lg:grid-cols-2">
          {visible.map((item) => {
            const vehicle = getVehicle(item.vehicleId);
            if (!vehicle) return null;
            const myReview = reviews[item.id];

            return (
              <article
                key={item.id}
                className="flex h-full flex-col gap-3 rounded-card bg-card p-4 text-on-card shadow-card"
              >
                <div className="flex items-center justify-between gap-2">
                  {item.status === "approved" ? (
                    <ApprovedBadge initialSeconds={item.expiresInSeconds ?? 0} />
                  ) : null}
                  {item.status === "paid" ? (
                    handoverConfirmed[item.id] ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-success-container px-3 py-1 text-label-sm font-medium text-on-success-container">
                        <CheckCheck className="size-4" aria-hidden="true" />
                        Handover confirmed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-success-container px-3 py-1 text-label-sm font-medium text-on-success-container">
                        <BadgeCheck className="size-4" aria-hidden="true" />
                        Paid · Handover ready
                      </span>
                    )
                  ) : null}
                  {item.status === "pending" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-soft px-3 py-1 text-label-sm font-medium text-navy">
                      <Hourglass className="size-4" aria-hidden="true" />
                      Pending owner approval
                    </span>
                  ) : null}
                  {item.status === "completed" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-page px-3 py-1 text-label-sm font-medium text-navy">
                      <CircleCheck className="size-4" aria-hidden="true" />
                      Completed
                    </span>
                  ) : null}
                  {item.status === "cancelled" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-error-container px-3 py-1 text-label-sm font-medium text-on-error-container">
                      <Ban className="size-4" aria-hidden="true" />
                      Cancelled
                    </span>
                  ) : null}
                  <span className="shrink-0 text-label-sm font-medium tabular-nums text-muted">
                    #{item.id}
                  </span>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-field bg-page">
                    <Image
                      src={vehicle.image}
                      alt={vehicle.imageAlt}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-title-md font-semibold text-navy">
                      {vehicle.title}
                    </h2>
                    <p className="text-pretty text-body-sm tabular-nums text-muted">
                      {formatRange(item.start, item.end)} · {item.days}{" "}
                      {item.days === 1 ? "day" : "days"} · {vehicle.area}, {vehicle.city}
                    </p>
                    {item.status === "paid" ? (
                      <p className="mt-0.5 text-body-sm font-medium tabular-nums text-navy">
                        Owner: {vehicle.owner.phone}
                      </p>
                    ) : (
                      <p className="mt-0.5 font-display text-title-md font-semibold tabular-nums text-navy">
                        {formatBDT(item.total)}
                      </p>
                    )}
                  </div>
                </div>

                {item.status === "approved" ? (
                  <footer className="mt-auto flex items-center gap-2 border-t border-border-subtle pt-3">
                    <Link
                      href={`/checkout/${item.vehicleId}?start=${item.start}&end=${item.end}&booking=${item.id}`}
                      className="inline-flex flex-1 items-center justify-center rounded-full bg-lime px-4 py-2.5 text-label-sm font-semibold tabular-nums text-on-lime transition-colors hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      Pay {formatBDT(item.total)} now
                    </Link>
                    <button
                      type="button"
                      onClick={() => setConfirm({ id: item.id, action: "cancel" })}
                      className={cn(outlineButton, "bg-page text-navy hover:bg-border-subtle")}
                    >
                      Cancel
                    </button>
                  </footer>
                ) : null}

                {item.status === "paid" ? (
                  <footer className="mt-auto border-t border-border-subtle pt-3">
                    {handoverConfirmed[item.id] ? (
                      <p className="flex items-start gap-2 rounded-field bg-success-container px-3 py-2 text-body-sm font-medium text-on-success-container">
                        <CheckCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        You confirmed pickup — waiting for the owner to confirm too.
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setHandoverConfirmed((previous) => ({ ...previous, [item.id]: true }))
                        }
                        className="w-full rounded-full bg-navy px-4 py-2.5 text-label-sm font-semibold text-on-navy transition-colors hover:bg-navy-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                      >
                        Confirm pickup handover
                      </button>
                    )}
                  </footer>
                ) : null}

                {item.status === "pending" ? (
                  <footer className="mt-auto flex items-center justify-between gap-3 border-t border-border-subtle pt-3">
                    <p className="text-pretty text-body-sm text-muted">
                      Pickup address unlocks after payment
                    </p>
                    <button
                      type="button"
                      onClick={() => setConfirm({ id: item.id, action: "withdraw" })}
                      className={cn(
                        outlineButton,
                        "shrink-0 bg-error-container py-2 text-on-error-container hover:opacity-90",
                      )}
                    >
                      Withdraw
                    </button>
                  </footer>
                ) : null}

                {item.status === "completed" ? (
                  <div className="mt-auto border-t border-border-subtle pt-3">
                    {myReview ? (
                      <p className="flex items-start gap-2 rounded-field bg-success-container px-3 py-2 text-body-sm font-medium text-on-success-container">
                        <Star className="mt-0.5 size-4 shrink-0 fill-current" aria-hidden="true" />
                        You rated this trip {myReview.rating}.0 — thanks for helping other renters.
                      </p>
                    ) : reviewFor === item.id ? (
                      <ReviewForm
                        vehicleTitle={vehicle.title}
                        onCancel={() => setReviewFor(null)}
                        onSubmit={(rating, comment) => {
                          setReviews((previous) => ({
                            ...previous,
                            [item.id]: { rating, comment },
                          }));
                          setReviewFor(null);
                        }}
                      />
                    ) : (
                      <footer className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setReviewFor(item.id)}
                          className="inline-flex flex-1 items-center justify-center rounded-full bg-lime px-4 py-2 text-label-sm font-semibold text-on-lime transition-colors hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                        >
                          {item.reviewPending ? "Leave review" : "Rate this trip"}
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadReceipt(item, vehicle)}
                          className={cn(outlineButton, "bg-page py-2 text-navy hover:bg-border-subtle")}
                        >
                          <Download className="size-4" aria-hidden="true" />
                          Receipt
                        </button>
                      </footer>
                    )}
                  </div>
                ) : null}
              </article>
            );
          })}
        </section>
      )}

      <Dialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        title={confirm?.action === "cancel" ? "Cancel this booking?" : "Withdraw this request?"}
        description={
          confirm?.action === "cancel"
            ? `Booking #${confirm.id} will be cancelled and your dates released. Cancelling before payment is free of charge.`
            : `Request #${confirm?.id ?? ""} will be withdrawn and the owner will stop reviewing it.`
        }
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => setConfirm(null)}
            className="inline-flex flex-1 items-center justify-center rounded-full bg-page px-4 py-2.5 text-label-sm font-semibold text-navy transition-colors hover:bg-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
          >
            Keep booking
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex flex-1 items-center justify-center rounded-full bg-error-container px-4 py-2.5 text-label-sm font-semibold text-on-error-container transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
          >
            {confirm?.action === "cancel" ? "Cancel booking" : "Withdraw request"}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
