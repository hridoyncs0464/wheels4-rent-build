import { NextResponse, type NextRequest } from "next/server";
import { getReadyDb, jsonError } from "@/lib/api-helpers";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const vehicle = await ready.db
    .collection("vehicles")
    .findOne({ id }, { projection: { _id: 0 } });

  if (!vehicle) return jsonError("Vehicle not found.", 404);
  return NextResponse.json({ ok: true, vehicle });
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

  const allowed: Record<string, unknown> = {};
  for (const key of [
    "title",
    "pricePerDay",
    "pickupAddress",
    "description",
    "bookedDates",
    "features",
  ]) {
    if (key in body) allowed[key] = body[key];
  }

  if (Object.keys(allowed).length === 0) {
    return jsonError("No updatable fields provided.", 400);
  }

  const updated = await ready.db
    .collection("vehicles")
    .findOneAndUpdate(
      { id },
      { $set: allowed },
      { returnDocument: "after", projection: { _id: 0 } },
    );

  if (!updated) return jsonError("Vehicle not found.", 404);
  return NextResponse.json({ ok: true, vehicle: updated });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const result = await ready.db.collection("vehicles").deleteOne({ id });
  if (result.deletedCount === 0) return jsonError("Vehicle not found.", 404);

  return NextResponse.json({ ok: true, deletedId: id });
}
