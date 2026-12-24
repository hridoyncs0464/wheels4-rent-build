import { NextResponse, type NextRequest } from "next/server";
import { getReadyDb, jsonError } from "@/lib/api-helpers";
import type { Booking, BookingStatus, Vehicle } from "@/lib/data";
import { addDays } from "@/lib/format";

type Params = { params: Promise<{ id: string }> };

const VALID_STATUSES: BookingStatus[] = [
  "pending",
  "approved",
  "paid",
  "completed",
  "cancelled",
];

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const booking = await ready.db
    .collection<Booking>("bookings")
    .findOne({ id }, { projection: { _id: 0 } });

  if (!booking) return jsonError("Booking not found.", 404);
  return NextResponse.json({ ok: true, booking });
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const existing = await ready.db
    .collection<Booking>("bookings")
    .findOne({ id }, { projection: { _id: 0 } });

  if (!existing) return jsonError("Booking not found.", 404);

  const updates: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  };

  if (typeof body.status === "string") {
    if (!VALID_STATUSES.includes(body.status as BookingStatus)) {
      return jsonError("Invalid booking status.", 400);
    }
    updates.status = body.status;
  }

  if (typeof body.reviewRating === "number") {
    updates.reviewRating = body.reviewRating;
    updates.reviewPending = false;
  }
  if (typeof body.reviewComment === "string") {
    updates.reviewComment = body.reviewComment.trim();
  }
  if (typeof body.reviewPending === "boolean") {
    updates.reviewPending = body.reviewPending;
  }

  const updated = await ready.db
    .collection<Booking>("bookings")
    .findOneAndUpdate(
      { id },
      { $set: updates },
      { returnDocument: "after", projection: { _id: 0 } },
    );

  // Sync vehicle bookedDates & payments when status becomes paid or approved.
  if (updates.status === "paid" || updates.status === "approved") {
    const dates = Array.from({ length: existing.days }, (_, i) =>
      addDays(existing.start, i),
    );
    await ready.db
      .collection<Vehicle>("vehicles")
      .updateOne(
        { id: existing.vehicleId },
        { $addToSet: { bookedDates: { $each: dates } } },
      );

    if (updates.status === "paid") {
      const vehicle = await ready.db
        .collection<Vehicle>("vehicles")
        .findOne({ id: existing.vehicleId }, { projection: { _id: 0 } });
      await ready.db.collection("payments").updateOne(
        { id: `pay-${id}` },
        {
          $set: {
            id: `pay-${id}`,
            bookingId: id,
            vehicle: vehicle?.title ?? existing.vehicleId,
            date: new Date().toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            }),
            amount: existing.total,
            tranId: `SSLC-${id}`,
          },
        },
        { upsert: true },
      );
    }
  }

  return NextResponse.json({ ok: true, booking: updated });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const result = await ready.db.collection("bookings").deleteOne({ id });
  if (result.deletedCount === 0) return jsonError("Booking not found.", 404);

  return NextResponse.json({ ok: true, deletedId: id });
}
