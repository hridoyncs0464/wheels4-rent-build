import { NextResponse, type NextRequest } from "next/server";
import { getReadyDb, jsonError } from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  const uid = request.nextUrl.searchParams.get("uid")?.trim();
  const email = request.nextUrl.searchParams.get("email")?.trim().toLowerCase();

  if (!uid && !email) {
    return jsonError("Provide uid or email query parameter.", 400);
  }

  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const filter = uid ? { uid } : { email };
  const user = await ready.db
    .collection("users")
    .findOne(filter, { projection: { _id: 0 } });

  if (!user) {
    return jsonError("User not found.", 404);
  }

  return NextResponse.json({ ok: true, user });
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const uid = typeof body.uid === "string" ? body.uid.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!uid || !email) {
    return jsonError("Both uid and email are required.", 400);
  }

  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const now = new Date().toISOString();
  const updateFields: Record<string, unknown> = {
    uid,
    email,
    updatedAt: now,
  };

  if (typeof body.name === "string" && body.name.trim()) {
    updateFields.name = body.name.trim();
    updateFields.firstName = body.name.trim().split(/\s+/)[0];
  }
  if (typeof body.phone === "string" && body.phone.trim()) {
    updateFields.phone = body.phone.trim();
  }
  if (typeof body.photoURL === "string" && body.photoURL.trim()) {
    updateFields.photoURL = body.photoURL.trim();
  }
  if (typeof body.provider === "string" && body.provider.trim()) {
    updateFields.provider = body.provider.trim();
  }

  const result = await ready.db.collection("users").findOneAndUpdate(
    { uid },
    {
      $set: updateFields,
      $setOnInsert: {
        role: "renter",
        city: "Dhaka",
        memberSince: new Date().getFullYear().toString(),
        licence: {
          number: "Pending verification",
          status: "Not uploaded",
          expires: "—",
          uploaded: "—",
        },
        createdAt: now,
      },
    },
    { upsert: true, returnDocument: "after", projection: { _id: 0 } },
  );

  return NextResponse.json({ ok: true, user: result });
}

export async function PATCH(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const uid = typeof body.uid === "string" ? body.uid.trim() : "";
  if (!uid) {
    return jsonError("uid is required.", 400);
  }

  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const updates: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  };

  if (typeof body.name === "string" && body.name.trim()) {
    updates.name = body.name.trim();
    updates.firstName = body.name.trim().split(/\s+/)[0];
  }
  if (typeof body.phone === "string") {
    updates.phone = body.phone.trim();
  }
  if (typeof body.city === "string" && body.city.trim()) {
    updates.city = body.city.trim();
  }
  if (typeof body.licenceNumber === "string" && body.licenceNumber.trim()) {
    updates["licence.number"] = body.licenceNumber.trim();
    updates["licence.status"] = "Pending review";
    updates["licence.uploaded"] = new Date().toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  }

  const updated = await ready.db
    .collection("users")
    .findOneAndUpdate(
      { uid },
      { $set: updates },
      { returnDocument: "after", projection: { _id: 0 } },
    );

  if (!updated) return jsonError("User not found.", 404);
  return NextResponse.json({ ok: true, user: updated });
}
