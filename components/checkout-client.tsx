"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  KeyRound,
  Lock,
  LockKeyhole,
  Star,
  Timer,
} from "lucide-react";
import { formatCountdown, useCountdown } from "@/components/pay-countdown";
import { Dialog } from "@/components/ui/dialog";
import type { Vehicle } from "@/lib/data";
import { formatBDT, formatWeekday } from "@/lib/format";
import { cn } from "@/lib/utils";

const PAY_BUTTON =
  "inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-lime px-5 py-3 text-label-lg font-semibold text-on-lime transition-colors duration-150 hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.98]";

export function CheckoutClient({
  vehicle,
  bookingId,
  start,
  end,
  days,
  total,
}: {
  vehicle: Vehicle;
  bookingId: string;
  start: string;
  end: string;
  days: number;
  total: number;
}) {
  const [paid, setPaid] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const remaining = useCountdown(102 * 60);

  const payControl = paid ? (
    <Link href="/bookings" className={PAY_BUTTON}>
      Go to my bookings
      <ArrowRight className="size-[18px]" aria-hidden="true" />
    </Link>
  ) : (
    <button type="button" onClick={() => setPayOpen(true)} className={PAY_BUTTON}>
      <Lock className="size-[18px]" aria-hidden="true" />
      <span className="tabular-nums">Pay with SSLCommerz</span>
    </button>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <header className="mx-auto w-full max-w-5xl px-5 pb-2 pt-4 lg:px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/bookings"
              aria-label="Back to bookings"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-card text-navy shadow-card transition-colors duration-150 hover:bg-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
            >
              <ArrowLeft className="size-5" aria-hidden="true" />
            </Link>
            <div className="min-w-0">
              <h1 className="truncate font-display text-title-lg font-semibold tabular-nums text-navy">
                Booking #{bookingId}
              </h1>
              <p className="text-body-sm text-navy-muted">SSLCommerz Checkout</p>
            </div>
          </div>

          {paid ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-success-container px-3 py-1 text-label-sm font-medium text-on-success-container">
              <BadgeCheck className="size-4" aria-hidden="true" />
              Paid
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-lime px-3 py-1 text-label-sm font-medium text-on-lime">
              <span className="size-1.5 rounded-full bg-navy" aria-hidden="true" />
              Approved
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 pb-32 lg:px-6 lg:pb-12">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="flex flex-col gap-4">
            {paid ? (
              <section
                role="status"
                aria-label="Payment status"
                className="flex items-center gap-3 rounded-card bg-success-container p-4 text-on-success-container shadow-card"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lime text-on-lime">
                  <BadgeCheck className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-title-md font-semibold">
                    Payment received — pickup details unlocked
                  </h2>
                  <p className="text-body-sm tabular-nums text-on-success-container/85">
                    SSLCommerz sandbox VALID · Tran ID SSLC-6F2A91 · {formatBDT(total)}
                  </p>
                </div>
              </section>
            ) : (
              <section
                aria-label="Payment deadline"
                className="flex items-center gap-3 rounded-card bg-navy p-4 text-on-navy shadow-card"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lime text-on-lime">
                  <Timer className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-title-md font-semibold text-on-navy">
                    Complete payment within 2 hours
                  </h2>
                  <p className="text-body-sm tabular-nums text-navy-soft">
                    Reserved until 11:45 AM · {formatCountdown(remaining)} left
                  </p>
                </div>
              </section>
            )}

            <article className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card">
              <div className="flex items-center gap-3">
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-field bg-page">
                  <Image
                    src={vehicle.image}
                    alt={vehicle.imageAlt}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-title-lg font-semibold text-navy">
                    {vehicle.title}
                  </h2>
                  <p className="text-body-sm text-muted">
                    {vehicle.area}, {vehicle.city} · {vehicle.transmission} · {vehicle.fuelType}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-lime-soft px-2.5 py-0.5 text-label-sm font-medium tabular-nums text-navy">
                    <Star className="size-3.5 fill-navy text-navy" aria-hidden="true" />
                    {vehicle.rating.toFixed(1)} · Verified host
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-border-subtle pt-3">
                <div className="rounded-field bg-page p-3">
                  <span className="block text-label-sm font-medium text-navy-muted">Pickup</span>
                  <span className="mt-0.5 block font-display text-title-md font-semibold tabular-nums text-navy">
                    {formatWeekday(start)}
                  </span>
                </div>
                <div className="rounded-field bg-page p-3">
                  <span className="block text-label-sm font-medium text-navy-muted">Return</span>
                  <span className="mt-0.5 block font-display text-title-md font-semibold tabular-nums text-navy">
                    {formatWeekday(end)}
                  </span>
                </div>
              </div>
            </article>

            <section
              aria-labelledby="price-heading"
              className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card"
            >
              <h2
                id="price-heading"
                className="font-display text-title-lg font-semibold text-navy"
              >
                Price summary
              </h2>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-3 text-body-md">
                  <span className="tabular-nums text-muted">
                    {formatBDT(vehicle.pricePerDay)} × {days} inclusive{" "}
                    {days === 1 ? "day" : "days"}
                  </span>
                  <span className="tabular-nums text-navy">{formatBDT(total)}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-body-md">
                  <span className="text-muted">Platform &amp; booking protection</span>
                  <span className="font-medium text-success">Included</span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-3">
                <span className="font-display text-title-md font-semibold text-navy">
                  Total due (BDT)
                </span>
                <span className="font-display text-headline-md font-bold tabular-nums text-navy">
                  {formatBDT(total)}
                </span>
              </div>
            </section>

            {paid ? (
              <section
                aria-label="Pickup details"
                className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card"
              >
                <div className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lime text-on-lime">
                    <KeyRound className="size-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-title-md font-semibold text-navy">
                      Pickup details unlocked
                    </h2>
                    <p className="mt-0.5 text-body-sm text-muted">
                      Show this booking reference and your driving licence at handover.
                    </p>
                  </div>
                </div>
                <dl className="grid gap-2 rounded-field bg-page p-3 sm:grid-cols-2">
                  <div>
                    <dt className="text-label-sm font-medium text-muted">Pickup address</dt>
                    <dd className="mt-0.5 text-body-md font-medium text-navy">
                      {vehicle.pickupAddress}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-label-sm font-medium text-muted">Host phone</dt>
                    <dd className="mt-0.5 text-body-md font-medium tabular-nums text-navy">
                      <a
                        href={`tel:${vehicle.owner.phone.replace(/\s+/g, "")}`}
                        className="rounded-sm underline underline-offset-4 hover:text-navy-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
                      >
                        {vehicle.owner.phone}
                      </a>{" "}
                      <span className="font-normal text-muted">· {vehicle.owner.name}</span>
                    </dd>
                  </div>
                </dl>
              </section>
            ) : (
              <section
                aria-label="Pickup privacy notice"
                className="flex items-start gap-3 rounded-card bg-card p-4 shadow-card"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-page text-navy">
                  <Lock className="size-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-title-md font-semibold text-navy">
                    Exact pickup address &amp; phone locked
                  </h2>
                  <p className="mt-0.5 text-pretty text-body-sm text-muted">
                    For owner privacy, the {vehicle.area} street address and host phone number
                    unlock immediately after SSLCommerz payment succeeds.
                  </p>
                </div>
              </section>
            )}

            {!paid ? (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setCancelOpen(true)}
                  className="inline-flex items-center justify-center rounded-full border border-border-subtle bg-card px-5 py-2.5 text-label-sm font-semibold text-error-text transition-colors duration-150 hover:bg-error-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
                >
                  Cancel booking request
                </button>
              </div>
            ) : null}
          </div>

          <aside className="hidden lg:sticky lg:top-6 lg:block">
            <div className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="block text-label-sm text-muted">Total (BDT)</span>
                  <span className="block font-display text-title-lg font-bold tabular-nums text-navy">
                    {formatBDT(total)}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-page px-2.5 py-1 text-label-sm font-medium text-navy">
                  <LockKeyhole className="size-3.5" aria-hidden="true" />
                  Secure
                </span>
              </div>
              <div className="flex">{payControl}</div>
              <p className="text-pretty text-body-sm text-muted">
                Secured by SSLCommerz · cards, bKash, Nagad and mobile banking. Wheels4Rent never
                stores your card details.
              </p>
            </div>
          </aside>
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-card/95 px-5 pb-safe pt-3 shadow-nav backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-label-sm text-muted">Total (BDT)</span>
            <span className="block font-display text-title-lg font-bold tabular-nums text-navy">
              {formatBDT(total)}
            </span>
          </div>
          {payControl}
        </div>
      </div>

      <Dialog
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title="SSLCommerz sandbox"
        description={`This preview is not connected to the live SSLCommerz gateway. Confirm to simulate a successful payment of ${formatBDT(total)} — no real money moves.`}
      >
        <dl className="grid grid-cols-2 gap-2 rounded-field bg-page p-3 text-body-sm">
          <div>
            <dt className="text-muted">Amount</dt>
            <dd className="font-semibold tabular-nums text-navy">{formatBDT(total)}</dd>
          </div>
          <div>
            <dt className="text-muted">Booking</dt>
            <dd className="font-semibold tabular-nums text-navy">#{bookingId}</dd>
          </div>
        </dl>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => setPayOpen(false)}
            className="inline-flex flex-1 items-center justify-center rounded-full bg-page px-4 py-2.5 text-label-sm font-semibold text-navy transition-colors hover:bg-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
          >
            Not yet
          </button>
          <button
            type="button"
            onClick={() => {
              void fetch(`/api/bookings/${bookingId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "paid" }),
              }).catch(() => {});
              setPaid(true);
              setPayOpen(false);
            }}
            className="inline-flex flex-1 items-center justify-center rounded-full bg-lime px-4 py-2.5 text-label-sm font-semibold text-on-lime transition-colors hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
          >
            Confirm demo payment
          </button>
        </div>
      </Dialog>

      <Dialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel this booking?"
        description={`Booking #${bookingId} will be cancelled and the dates released. You have not been charged.`}
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => setCancelOpen(false)}
            className="inline-flex flex-1 items-center justify-center rounded-full bg-page px-4 py-2.5 text-label-sm font-semibold text-navy transition-colors hover:bg-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
          >
            Keep booking
          </button>
          <Link
            href="/bookings"
            className={cn(
              "inline-flex flex-1 items-center justify-center rounded-full bg-error-container px-4 py-2.5 text-label-sm font-semibold text-on-error-container transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2",
            )}
          >
            Yes, cancel booking
          </Link>
        </div>
      </Dialog>
    </div>
  );
}
