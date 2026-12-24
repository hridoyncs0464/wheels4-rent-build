import {
  ADMIN_PAYOUTS,
  ADMIN_REVENUE,
  ADMIN_STATS,
  OWNER,
  OWNER_APPLICATIONS,
  OWNER_EARNINGS,
  OWNER_REQUESTS,
  OWNER_STATS,
  OWNER_VEHICLE_IDS,
  RECENT_PAYMENTS,
  REFUND_REQUESTS,
  RENTER_BOOKINGS,
  VEHICLE_APPROVALS,
  VEHICLES,
  type Booking,
  type OwnerRequest,
  type Vehicle,
} from "@/lib/data";
import { getDb, isMongoConfigured } from "@/lib/mongodb";
import { ensureSeeded } from "@/lib/seed";

async function getSeededDb() {
  if (!isMongoConfigured()) return null;
  try {
    const db = await getDb();
    await ensureSeeded(db);
    return db;
  } catch {
    return null;
  }
}

export async function getAllVehicles(): Promise<Vehicle[]> {
  const db = await getSeededDb();
  if (!db) return VEHICLES;
  return db
    .collection<Vehicle>("vehicles")
    .find({}, { projection: { _id: 0 } })
    .toArray();
}

export async function getVehicleById(id: string): Promise<Vehicle | undefined> {
  const db = await getSeededDb();
  if (!db) return VEHICLES.find((v) => v.id === id);
  const doc = await db
    .collection<Vehicle>("vehicles")
    .findOne({ id }, { projection: { _id: 0 } });
  return doc ?? undefined;
}

export interface PaymentRecord {
  id: string;
  bookingId?: string;
  vehicle: string;
  date: string;
  amount: number;
}

export async function getBookingsAndPayments(): Promise<{
  bookings: Booking[];
  payments: PaymentRecord[];
  vehicles: Vehicle[];
}> {
  const db = await getSeededDb();
  if (!db) {
    return {
      bookings: RENTER_BOOKINGS,
      payments: RECENT_PAYMENTS,
      vehicles: VEHICLES,
    };
  }

  const [bookings, payments, vehicles] = await Promise.all([
    db
      .collection<Booking>("bookings")
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .toArray(),
    db
      .collection<PaymentRecord>("payments")
      .find({}, { projection: { _id: 0 } })
      .toArray(),
    db
      .collection<Vehicle>("vehicles")
      .find({}, { projection: { _id: 0 } })
      .toArray(),
  ]);

  return { bookings, payments, vehicles };
}

export interface PersistedOwnerRequest extends OwnerRequest {
  decision?: "approved" | "declined" | null;
}

export async function getOwnerDashboardData() {
  const db = await getSeededDb();
  if (!db) {
    const ownerVehicles = OWNER_VEHICLE_IDS.map((id) =>
      VEHICLES.find((v) => v.id === id),
    ).filter((v): v is Vehicle => Boolean(v));
    return {
      owner: OWNER,
      vehicles: ownerVehicles,
      requests: OWNER_REQUESTS as PersistedOwnerRequest[],
      stats: OWNER_STATS,
      earnings: OWNER_EARNINGS,
    };
  }

  const [vehicles, requests] = await Promise.all([
    db
      .collection<Vehicle>("vehicles")
      .find({ "owner.name": OWNER.name }, { projection: { _id: 0 } })
      .toArray(),
    db
      .collection<PersistedOwnerRequest>("owner_requests")
      .find({}, { projection: { _id: 0 } })
      .toArray(),
  ]);

  const ownerVehicles =
    vehicles.length > 0
      ? vehicles
      : OWNER_VEHICLE_IDS.map((id) => VEHICLES.find((v) => v.id === id)).filter(
          (v): v is Vehicle => Boolean(v),
        );

  return {
    owner: OWNER,
    vehicles: ownerVehicles,
    requests,
    stats: {
      ...OWNER_STATS,
      activeVehicles: ownerVehicles.length,
    },
    earnings: OWNER_EARNINGS,
  };
}

export interface OwnerApplicationItem {
  id: string;
  name: string;
  area: string;
  licence: string;
  submitted: string;
  decision?: "approved" | "rejected" | null;
}

export interface VehicleApprovalItem {
  id: string;
  title: string;
  owner: string;
  area: string;
  category: string;
  pricePerDay: number;
  decision?: "approved" | "rejected" | null;
}

export interface RefundRequestItem {
  id: string;
  bookingRef: string;
  amount: number;
  note: string;
  requested: string;
  refunded?: boolean;
}

export interface PayoutItem {
  id: string;
  owner: string;
  amount: number;
  note: string;
  status: string;
}

export async function getAdminDashboardData() {
  const db = await getSeededDb();
  if (!db) {
    return {
      stats: ADMIN_STATS,
      revenue: ADMIN_REVENUE,
      ownerApplications: OWNER_APPLICATIONS as OwnerApplicationItem[],
      vehicleApprovals: VEHICLE_APPROVALS as VehicleApprovalItem[],
      refundRequests: REFUND_REQUESTS as RefundRequestItem[],
      payouts: ADMIN_PAYOUTS as PayoutItem[],
    };
  }

  const [ownerApplications, vehicleApprovals, refundRequests, payouts, userCount] =
    await Promise.all([
      db
        .collection<OwnerApplicationItem>("owner_applications")
        .find({}, { projection: { _id: 0 } })
        .toArray(),
      db
        .collection<VehicleApprovalItem>("vehicle_approvals")
        .find({}, { projection: { _id: 0 } })
        .toArray(),
      db
        .collection<RefundRequestItem>("refund_requests")
        .find({}, { projection: { _id: 0 } })
        .toArray(),
      db
        .collection<PayoutItem>("payouts")
        .find({}, { projection: { _id: 0 } })
        .toArray(),
      db.collection("users").countDocuments(),
    ]);

  const pendingApprovals =
    ownerApplications.filter((a) => !a.decision).length +
    vehicleApprovals.filter((v) => !v.decision).length +
    refundRequests.filter((r) => !r.refunded).length;

  return {
    stats: {
      ...ADMIN_STATS,
      pendingApprovals,
      activeUsers: Math.max(ADMIN_STATS.activeUsers, userCount),
    },
    revenue: ADMIN_REVENUE,
    ownerApplications,
    vehicleApprovals,
    refundRequests,
    payouts,
  };
}
