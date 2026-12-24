import type { Metadata } from "next";
import { BookingsClient } from "@/components/bookings-client";
import { SiteLayout } from "@/components/site-layout";
import { type Booking } from "@/lib/data";
import { getBookingsAndPayments, getVehicleById } from "@/lib/db-queries";
import { addDays, inclusiveDays, isValidISODate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My bookings",
  description:
    "Track booking requests, pay for approved trips, confirm handovers, download receipts and leave reviews.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function BookingsPage({ searchParams }: { searchParams: SearchParams }) {
  const [params, { bookings }] = await Promise.all([
    searchParams,
    getBookingsAndPayments(),
  ]);

  const requestedVehicleId = first(params.requested) ?? "";
  const vehicle = requestedVehicleId ? await getVehicleById(requestedVehicleId) : undefined;
  const start = first(params.start);
  const end = first(params.end);

  let requestedBooking: Booking | null = null;

  if (vehicle && isValidISODate(start) && isValidISODate(end) && end >= start) {
    const days = inclusiveDays(start, end);
    const dates = Array.from({ length: days }, (_, index) => addDays(start, index));
    const overlapsBooked = dates.some((date) => vehicle.bookedDates.includes(date));

    if (days >= 1 && days <= 30 && !overlapsBooked) {
      // Total is always recalculated here from server-side daily price, never trusted from the client.
      requestedBooking = {
        id: "W4R-2056",
        vehicleId: vehicle.id,
        status: "pending",
        start,
        end,
        days,
        total: days * vehicle.pricePerDay,
      };
    }
  }

  return (
    <SiteLayout active="bookings">
      <main className="mx-auto w-full max-w-5xl px-5 pt-1 lg:px-6 lg:pt-4">
        <BookingsClient
          key={requestedBooking ? `${requestedBooking.vehicleId}-${start}-${end}` : "seeded"}
          bookings={bookings}
          requestedBooking={requestedBooking}
        />
      </main>
    </SiteLayout>
  );
}
