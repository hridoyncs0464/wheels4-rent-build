import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutClient } from "@/components/checkout-client";
import { TODAY } from "@/lib/data";
import { getBookingsAndPayments, getVehicleById } from "@/lib/db-queries";
import { addDays, inclusiveDays, isValidISODate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Booking checkout",
  description:
    "Pay for your approved Wheels4Rent booking securely via SSLCommerz and unlock the exact pickup address and host phone number.",
};

type Params = Promise<{ id: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function firstFreeDate(bookedDates: string[]): string {
  for (let offset = 0; offset < 30; offset += 1) {
    const candidate = addDays(TODAY, offset);
    if (!bookedDates.includes(candidate)) return candidate;
  }
  return TODAY;
}

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const [query, vehicle, { bookings }] = await Promise.all([
    searchParams,
    getVehicleById(id),
    getBookingsAndPayments(),
  ]);

  if (!vehicle) notFound();

  const approvedBooking = bookings.find(
    (booking) => booking.vehicleId === vehicle.id && booking.status === "approved",
  );

  const defaultStart = approvedBooking?.start ?? firstFreeDate(vehicle.bookedDates);
  const defaultEnd = approvedBooking?.end ?? addDays(defaultStart, 2);

  const rawStart = first(query.start);
  const rawEnd = first(query.end);

  let start = isValidISODate(rawStart) ? rawStart : defaultStart;
  let end = isValidISODate(rawEnd) ? rawEnd : defaultEnd;

  if (end < start) {
    const swap = start;
    start = end;
    end = swap;
  }

  let days = inclusiveDays(start, end);
  if (days > 30) {
    days = 30;
    end = addDays(start, days - 1);
  }

  // Always recalculate the total on the server from the daily rate — never trust a client price.
  const total = days * vehicle.pricePerDay;

  const bookingParam = first(query.booking);
  const bookingId = /^[A-Za-z0-9-]{4,16}$/.test(bookingParam ?? "")
    ? (bookingParam as string).toUpperCase()
    : approvedBooking?.id ?? "W4R-2060";

  return (
    <CheckoutClient
      vehicle={vehicle}
      bookingId={bookingId}
      start={start}
      end={end}
      days={days}
      total={total}
    />
  );
}
