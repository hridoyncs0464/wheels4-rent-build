import { NextResponse, type NextRequest } from "next/server";
import { getReadyDb, jsonError } from "@/lib/api-helpers";
import type { Booking, Vehicle } from "@/lib/data";
import { addDays, inclusiveDays, isValidISODate } from "@/lib/format";

export async function GET(request: NextRequest) {
  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const status = request.nextUrl.searchParams.get("status")?.trim();
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;

  const bookings = await ready.db
    .collection<Booking>("bookings")
    .find(filter, { projection: { _id: 0 } })
    .sort({ createdAt: -1 })
    .toArray();

  return NextResponse.json({ ok: true, bookings });
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const vehicleId =
    typeof body.vehicleId === "string" ? body.vehicleId.trim() : "";
  const start = typeof body.start === "string" ? body.start.trim() : "";
  const end = typeof body.end === "string" ? body.end.trim() : "";

  if (!vehicleId || !isValidISODate(start) || !isValidISODate(end) || end < start) {
    return jsonError("Valid vehicleId, start, and end dates are required.", 400);
  }

  const days = inclusiveDays(start, end);
  if (days < 1 || days > 30) {
    return jsonError("Booking length must be between 1 and 30 days.", 400);
  }

  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const vehicle = await ready.db
    .collection<Vehicle>("vehicles")
    .findOne({ id: vehicleId }, { projection: { _id: 0 } });

  if (!vehicle) {
    return jsonError("Vehicle not found.", 404);
  }

  const requestedDates = Array.from({ length: days }, (_, i) => addDays(start, i));
  const overlapsBooked = requestedDates.some((d) => vehicle.bookedDates.includes(d));
  if (overlapsBooked) {
    return jsonError("One or more selected dates are already booked.", 409);
  }

  const id =
    typeof body.id === "string" && /^W4R-[A-Z0-9]+$/i.test(body.id)
      ? body.id.toUpperCase()
      : `W4R-${Math.floor(2100 + Math.random() * 7800)}`;

  // Always compute total server-side from vehicle.pricePerDay.
  const total = days * vehicle.pricePerDay;

  const booking: Booking & { renterName?: string; renterEmail?: string; createdAt: string } = {
    id,
    vehicleId: vehicle.id,
    status: "pending",
    start,
    end,
    days,
    total,
    renterName:
      typeof body.renterName === "string" && body.renterName.trim()
        ? body.renterName.trim()
        : "Tariqul Islam",
    renterEmail:
      typeof body.renterEmail === "string" && body.renterEmail.trim()
        ? body.renterEmail.trim().toLowerCase()
        : undefined,
    createdAt: new Date().toISOString(),
  };

  await ready.db.collection("bookings").insertOne({ ...booking });

  await ready.db.collection("owner_requests").insertOne({
    id: `req-${id.toLowerCase()}`,
    bookingId: id,
    vehicleId: vehicle.id,
    renter: booking.renterName,
    start,
    end,
    days,
    total,
    decision: null,
  });

  return NextResponse.json({ ok: true, booking }, { status: 201 });
}
