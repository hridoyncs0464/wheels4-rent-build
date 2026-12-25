"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Star } from "lucide-react";
import { useAuth } from "@/lib/auth";
import type { Vehicle } from "@/lib/data";
import { createBookingDoc } from "@/lib/firestore";
import {
  dayOfMonth,
  formatBDT,
  formatShort,
  formatWeekday,
  getUpcomingDates,
  inclusiveDays,
  weekdayShort,
} from "@/lib/format";
import { cn } from "@/lib/utils";

const CTA_BASE =
  "inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-label-lg font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card";

export function VehicleBooking({
  vehicle,
  today,
  windowDays,
}: {
  vehicle: Vehicle;
  today: string;
  windowDays: number;
}) {
  const router = useRouter();
  const { profile } = useAuth();
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");

  const dates = useMemo(() => getUpcomingDates(today, windowDays), [today, windowDays]);
  const booked = useMemo(() => new Set(vehicle.bookedDates), [vehicle.bookedDates]);

  const ready = Boolean(start && end);
  const days = ready && start && end ? inclusiveDays(start, end) : 0;
  const total = days * vehicle.pricePerDay;

  function selectDate(iso: string) {
    if (booked.has(iso)) return;
    if (!start || end) {
      setStart(iso);
      setEnd(null);
      return;
    }
    if (iso < start) {
      setStart(iso);
      setEnd(null);
      return;
    }
    setEnd(iso);
  }

  async function handleProceed() {
    if (!ready || !start || !end) return;
    if (!profile) {
      router.push("/signin");
      return;
    }
    setSubmitting(true);
    setBookingError("");
    try {
      await createBookingDoc({
        renterId: profile.uid,
        renterName: profile.fullName,
        renterEmail: profile.email,
        renterPhone: profile.phone,
        vehicleId: vehicle.id,
        pickupDate: start,
        returnDate: end,
      });
      router.push("/renter/bookings");
    } catch (error) {
      setBookingError(
        error instanceof Error
          ? error.message
          : "Unable to submit booking request.",
      );
      setSubmitting(false);
    }
  }

  const proceed =
    ready && start && end ? (
      <button
        type="button"
        disabled={submitting}
        onClick={() => void handleProceed()}
        className={cn(CTA_BASE, "bg-lime text-on-lime hover:bg-lime-hover disabled:opacity-60")}
      >
        {submitting ? "Submitting..." : "Submit booking request"}
        <ArrowRight className="size-4" aria-hidden="true" />
      </button>
    ) : (
      <button type="button" disabled className={cn(CTA_BASE, "cursor-not-allowed bg-border-subtle text-muted")}>
        {start ? "Select return date" : "Select pickup date"}
      </button>
    );

  return (
    <>
      <section
        id="availability"
        aria-labelledby="availability-heading"
        className="flex min-w-0 scroll-mt-24 flex-col gap-4 rounded-card bg-card p-4 shadow-card lg:sticky lg:top-24"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-headline-md font-bold tabular-nums text-navy">
              {formatBDT(vehicle.pricePerDay)}{" "}
              <span className="text-body-md font-normal text-muted">/ day</span>
            </p>
            <p className="mt-0.5 text-pretty text-body-sm text-muted">
              Inclusive-day pricing — pickup and return day both count.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-lime px-2.5 py-1 text-label-sm font-semibold tabular-nums text-on-lime">
            <Star className="size-3.5 fill-on-lime" aria-hidden="true" />
            <span className="sr-only">Rated </span>
            {vehicle.rating.toFixed(1)}
          </span>
        </div>

        {bookingError ? (
          <p role="alert" className="rounded-field bg-error-container px-3 py-2 text-body-sm text-on-error-container">
            {bookingError}
          </p>
        ) : null}

        <div className="flex flex-col gap-2">
          <h2 id="availability-heading" className="font-display text-title-md font-semibold text-navy">
            Check availability
          </h2>
          <p className="text-body-sm text-muted">
            Tap a pickup date, then a return date. Booked days are locked.
          </p>

          <div
            role="group"
            aria-label="Choose pickup and return dates"
            className="no-scrollbar -mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1"
          >
            {dates.map((iso) => {
              const isBooked = booked.has(iso);
              const isStart = iso === start;
              const isEnd = iso === end;
              const isBetween = Boolean(start && end && iso > start && iso < end);
              const isSelected = isStart || isEnd || isBetween;
              const caption = isBooked
                ? "Booked"
                : isStart && isEnd
                  ? "1 day"
                  : isStart
                    ? "Pickup"
                    : isEnd
                      ? "Return"
                      : formatShort(iso).split(" ")[0];

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={isBooked}
                  aria-pressed={isSelected}
                  aria-label={`${formatWeekday(iso)}${isBooked ? ", booked" : ""}${isStart ? ", pickup date" : ""}${isEnd ? ", return date" : ""}`}
                  onClick={() => selectDate(iso)}
                  className={cn(
                    "flex w-16 shrink-0 snap-start flex-col items-center gap-0.5 rounded-field border px-1.5 py-2.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                    isBooked && "cursor-not-allowed border-border-subtle bg-page text-muted",
                    !isBooked &&
                      isSelected &&
                      "border-lime bg-lime text-on-lime shadow-[inset_0_0_0_1px_rgba(20,27,45,0.08)]",
                    !isBooked &&
                      !isSelected &&
                      "border-border-subtle bg-card text-navy hover:border-navy hover:bg-lime-soft",
                  )}
                >
                  <span className="text-[11px] font-medium uppercase tracking-wide">
                    {weekdayShort(iso)}
                  </span>
                  <span className="font-display text-title-lg font-bold tabular-nums">
                    {dayOfMonth(iso)}
                  </span>
                  <span
                    className={cn(
                      "text-[11px]",
                      isBooked ? "font-medium text-error-text" : "opacity-75",
                    )}
                  >
                    {caption}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-field bg-page p-3">
            <span className="block text-label-sm font-medium text-muted">Pickup</span>
            <span className="mt-0.5 block font-display text-title-md font-semibold tabular-nums text-navy">
              {start ? formatWeekday(start) : "Select date"}
            </span>
          </div>
          <div className="rounded-field bg-page p-3">
            <span className="block text-label-sm font-medium text-muted">Return</span>
            <span className="mt-0.5 block font-display text-title-md font-semibold tabular-nums text-navy">
              {end ? formatWeekday(end) : "Select date"}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-border-subtle pt-3">
          {ready ? (
            <>
              <div className="flex items-center justify-between gap-3 text-body-md">
                <span className="tabular-nums text-muted">
                  {formatBDT(vehicle.pricePerDay)} × {days} inclusive {days === 1 ? "day" : "days"}
                </span>
                <span className="font-medium tabular-nums text-navy">{formatBDT(total)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-display text-title-md font-semibold text-navy">
                  Total due (BDT)
                </span>
                <span className="font-display text-headline-md font-bold tabular-nums text-navy">
                  {formatBDT(total)}
                </span>
              </div>
              <p className="text-body-sm text-muted">
                Sending a request is free — you only pay after {vehicle.owner.name.split(" ")[0]}{" "}
                approves your dates.
              </p>
            </>
          ) : (
            <p className="text-pretty text-body-sm text-muted">
              {start
                ? "Now choose a return date on or after pickup to see your price summary."
                : "Choose a pickup date to see your price summary. You will not be charged until the owner approves."}
            </p>
          )}
        </div>

        <div className="hidden lg:flex">{proceed}</div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-card/95 px-5 pb-safe pt-3 shadow-nav backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-label-sm text-muted">
              {ready ? `${days} inclusive ${days === 1 ? "day" : "days"}` : "From"}
            </span>
            <span className="block font-display text-title-lg font-bold tabular-nums text-navy">
              {ready ? formatBDT(total) : `${formatBDT(vehicle.pricePerDay)} / day`}
            </span>
          </div>
          {proceed}
        </div>
      </div>
    </>
  );
}
