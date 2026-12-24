import { NextResponse, type NextRequest } from "next/server";
import { getReadyDb, jsonError } from "@/lib/api-helpers";

export async function GET() {
  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const [ownerApplications, vehicleApprovals, refundRequests, payouts] =
    await Promise.all([
      ready.db
        .collection("owner_applications")
        .find({}, { projection: { _id: 0 } })
        .toArray(),
      ready.db
        .collection("vehicle_approvals")
        .find({}, { projection: { _id: 0 } })
        .toArray(),
      ready.db
        .collection("refund_requests")
        .find({}, { projection: { _id: 0 } })
        .toArray(),
      ready.db
        .collection("payouts")
        .find({}, { projection: { _id: 0 } })
        .toArray(),
    ]);

  return NextResponse.json({
    ok: true,
    ownerApplications,
    vehicleApprovals,
    refundRequests,
    payouts,
  });
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const type = typeof body.type === "string" ? body.type : "";
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const decision = body.decision;

  if (!id || !type) {
    return jsonError("Provide type, id, and decision.", 400);
  }

  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const now = new Date().toISOString();

  if (type === "owner_application") {
    const updated = await ready.db
      .collection("owner_applications")
      .findOneAndUpdate(
        { id },
        { $set: { decision, updatedAt: now } },
        { returnDocument: "after", projection: { _id: 0 } },
      );
    if (!updated) return jsonError("Application not found.", 404);
    return NextResponse.json({ ok: true, item: updated });
  }

  if (type === "vehicle_approval") {
    const updated = await ready.db
      .collection("vehicle_approvals")
      .findOneAndUpdate(
        { id },
        { $set: { decision, updatedAt: now } },
        { returnDocument: "after", projection: { _id: 0 } },
      );
    if (!updated) return jsonError("Vehicle approval not found.", 404);
    return NextResponse.json({ ok: true, item: updated });
  }

  if (type === "refund_request") {
    const updated = await ready.db
      .collection("refund_requests")
      .findOneAndUpdate(
        { id },
        { $set: { refunded: Boolean(decision), updatedAt: now } },
        { returnDocument: "after", projection: { _id: 0 } },
      );
    if (!updated) return jsonError("Refund request not found.", 404);
    return NextResponse.json({ ok: true, item: updated });
  }

  if (type === "payout") {
    const updated = await ready.db
      .collection("payouts")
      .findOneAndUpdate(
        { id },
        { $set: { status: String(decision || "Paid"), updatedAt: now } },
        { returnDocument: "after", projection: { _id: 0 } },
      );
    if (!updated) return jsonError("Payout not found.", 404);
    return NextResponse.json({ ok: true, item: updated });
  }

  return jsonError("Unsupported admin action type.", 400);
}
