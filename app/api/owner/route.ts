import { NextResponse, type NextRequest } from "next/server";
import { getReadyDb, jsonError } from "@/lib/api-helpers";
import type { Vehicle } from "@/lib/data";
import { addDays } from "@/lib/format";

export async function GET() {
  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const [requests, vehicles] = await Promise.all([
    ready.db
      .collection("owner_requests")
      .find({}, { projection: { _id: 0 } })
      .toArray(),
    ready.db
      .collection<Vehicle>("vehicles")
      .find({}, { projection: { _id: 0 } })
      .toArray(),
  ]);

  return NextResponse.json({ ok: true, requests, vehicles });
}

export async function PATCH(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  const decision =
    body.decision === "approved" || body.decision === "declined"
      ? body.decision
      : body.decision === null
        ? null
        : undefined;

  if (!id || decision === undefined) {
    return jsonError("Provide id and decision ('approved', 'declined', or null).", 400);
  }

  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const updated = await ready.db
    .collection("owner_requests")
    .findOneAndUpdate(
      { id },
      { $set: { decision, updatedAt: new Date().toISOString() } },
      { returnDocument: "after", projection: { _id: 0 } },
    );

  if (!updated) return jsonError("Owner request not found.", 404);

  // If approved, also hold dates on the vehicle and update linked booking if present.
  if (decision === "approved" && typeof updated.vehicleId === "string") {
    const days = Number(updated.days) || 1;
    const start = String(updated.start);
    const dates = Array.from({ length: days }, (_, i) => addDays(start, i));
    await ready.db
      .collection<Vehicle>("vehicles")
      .updateOne(
        { id: updated.vehicleId },
        { $addToSet: { bookedDates: { $each: dates } } },
      );
    if (typeof updated.bookingId === "string") {
      await ready.db
        .collection("bookings")
        .updateOne(
          { id: updated.bookingId },
          { $set: { status: "approved", expiresInSeconds: 120 * 60 } },
        );
    }
  } else if (decision === "declined" && typeof updated.bookingId === "string") {
    await ready.db
      .collection("bookings")
      .updateOne({ id: updated.bookingId }, { $set: { status: "cancelled" } });
  }

  return NextResponse.json({ ok: true, request: updated });
}
