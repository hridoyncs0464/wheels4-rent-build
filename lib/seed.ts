import type { Db } from "mongodb";
import {
  ADMIN_PAYOUTS,
  OWNER_APPLICATIONS,
  OWNER_REQUESTS,
  RECENT_PAYMENTS,
  REFUND_REQUESTS,
  RENTER,
  RENTER_BOOKINGS,
  VEHICLE_APPROVALS,
  VEHICLES,
} from "@/lib/data";

let seededOnce = false;

/**
 * Populates MongoDB collections with initial data if they are empty.
 */
export async function ensureSeeded(db: Db): Promise<void> {
  if (seededOnce) return;

  const existingVehicles = await db.collection("vehicles").countDocuments();
  if (existingVehicles === 0) {
    await db.collection("vehicles").insertMany(VEHICLES.map((v) => ({ ...v })));
  }

  const existingBookings = await db.collection("bookings").countDocuments();
  if (existingBookings === 0) {
    await db
      .collection("bookings")
      .insertMany(RENTER_BOOKINGS.map((b) => ({ ...b, createdAt: new Date().toISOString() })));
  }

  const existingPayments = await db.collection("payments").countDocuments();
  if (existingPayments === 0) {
    await db.collection("payments").insertMany(RECENT_PAYMENTS.map((p) => ({ ...p })));
  }

  const existingRequests = await db.collection("owner_requests").countDocuments();
  if (existingRequests === 0) {
    await db
      .collection("owner_requests")
      .insertMany(OWNER_REQUESTS.map((r) => ({ ...r, decision: null })));
  }

  const existingApps = await db.collection("owner_applications").countDocuments();
  if (existingApps === 0) {
    await db
      .collection("owner_applications")
      .insertMany(OWNER_APPLICATIONS.map((a) => ({ ...a, decision: null })));
  }

  const existingVehicleApprovals = await db
    .collection("vehicle_approvals")
    .countDocuments();
  if (existingVehicleApprovals === 0) {
    await db
      .collection("vehicle_approvals")
      .insertMany(VEHICLE_APPROVALS.map((v) => ({ ...v, decision: null })));
  }

  const existingRefunds = await db.collection("refund_requests").countDocuments();
  if (existingRefunds === 0) {
    await db
      .collection("refund_requests")
      .insertMany(REFUND_REQUESTS.map((r) => ({ ...r, refunded: false })));
  }

  const existingPayouts = await db.collection("payouts").countDocuments();
  if (existingPayouts === 0) {
    await db.collection("payouts").insertMany(ADMIN_PAYOUTS.map((p) => ({ ...p })));
  }

  const existingUsers = await db.collection("users").countDocuments();
  if (existingUsers === 0) {
    await db.collection("users").insertOne({
      uid: "demo-renter",
      role: "renter",
      ...RENTER,
      createdAt: new Date().toISOString(),
    });
  }

  seededOnce = true;
}

/**
 * Clears and re-seeds all collections in MongoDB.
 */
export async function resetAndSeed(db: Db): Promise<Record<string, number>> {
  seededOnce = false;
  const collections = [
    "vehicles",
    "bookings",
    "payments",
    "owner_requests",
    "owner_applications",
    "vehicle_approvals",
    "refund_requests",
    "payouts",
    "users",
  ];

  await Promise.all(collections.map((name) => db.collection(name).deleteMany({})));
  await ensureSeeded(db);

  return {
    vehicles: VEHICLES.length,
    bookings: RENTER_BOOKINGS.length,
    payments: RECENT_PAYMENTS.length,
    ownerRequests: OWNER_REQUESTS.length,
    ownerApplications: OWNER_APPLICATIONS.length,
    vehicleApprovals: VEHICLE_APPROVALS.length,
    refundRequests: REFUND_REQUESTS.length,
    payouts: ADMIN_PAYOUTS.length,
    users: 1,
  };
}
