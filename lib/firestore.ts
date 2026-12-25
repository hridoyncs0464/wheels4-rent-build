import {
  type FieldValue,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { addDays, inclusiveDays } from "@/lib/format";
import { isPublicRole } from "@/lib/roles";
import type {
  AccountStatus,
  ApprovalStatus,
  BookingDoc,
  BookingWorkflowStatus,
  FavoriteDoc,
  NotificationDoc,
  PaymentStatus,
  PlatformSettingsDoc,
  ReviewDoc,
  TransactionDoc,
  UserProfile,
  UserRole,
  VehicleDoc,
} from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Users                                                               */
/* ------------------------------------------------------------------ */

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function createUserProfile(input: {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  role: "owner" | "renter";
  photoURL?: string;
  skipExistingCheck?: boolean;
}): Promise<UserProfile> {
  if (!isPublicRole(input.role)) {
    throw new Error("Public registration only allows 'owner' or 'renter' roles.");
  }

  const userRef = doc(db, "users", input.uid);
  if (!input.skipExistingCheck) {
    const existing = await getDoc(userRef);
    if (existing.exists()) {
      return existing.data() as UserProfile;
    }
  }

  const payload = {
    uid: input.uid,
    fullName: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    role: input.role,
    photoURL: input.photoURL ?? "",
    status: "active" as AccountStatus,
    city: "Dhaka",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(userRef, payload);

  return {
    uid: payload.uid,
    fullName: payload.fullName,
    email: payload.email,
    phone: payload.phone,
    role: payload.role,
    photoURL: payload.photoURL,
    status: payload.status,
    city: payload.city,
    createdAt: null,
    updatedAt: null,
  };
}

export async function updateUserProfile(
  uid: string,
  updates: Partial<Pick<UserProfile, "fullName" | "phone" | "photoURL" | "city" | "licenceNumber">>,
): Promise<void> {
  await updateDoc(doc(db, "users", uid), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function listAllUsers(): Promise<UserProfile[]> {
  const snap = await getDocs(
    query(collection(db, "users"), orderBy("createdAt", "desc")),
  );
  return snap.docs.map((d) => d.data() as UserProfile);
}

export async function adminUpdateUser(
  uid: string,
  updates: Partial<Pick<UserProfile, "role" | "status">>,
): Promise<void> {
  await updateDoc(doc(db, "users", uid), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

/* ------------------------------------------------------------------ */
/* Vehicles                                                            */
/* ------------------------------------------------------------------ */

export async function uploadVehicleImage(
  ownerId: string,
  file: File,
): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storageRef = ref(
    storage,
    `vehicles/${ownerId}/${Date.now()}-${safeName}`,
  );
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function createVehicleDoc(
  input: Omit<
    VehicleDoc,
    "id" | "approvalStatus" | "bookedDates" | "rating" | "reviewCount" | "createdAt" | "updatedAt"
  >,
): Promise<VehicleDoc> {
  const docRef = doc(collection(db, "vehicles"));
  const payload: Omit<VehicleDoc, "createdAt" | "updatedAt"> & {
    createdAt: ReturnType<typeof serverTimestamp>;
    updatedAt: ReturnType<typeof serverTimestamp>;
  } = {
    ...input,
    id: docRef.id,
    approvalStatus: "pending",
    bookedDates: [],
    rating: 5.0,
    reviewCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await setDoc(docRef, payload);
  return payload as unknown as VehicleDoc;
}

export async function getVehicleDoc(id: string): Promise<VehicleDoc | null> {
  const snap = await getDoc(doc(db, "vehicles", id));
  if (!snap.exists()) return null;
  return { ...(snap.data() as VehicleDoc), id: snap.id };
}

export async function listApprovedVehicles(): Promise<VehicleDoc[]> {
  const snap = await getDocs(
    query(
      collection(db, "vehicles"),
      where("approvalStatus", "==", "approved"),
      where("availability", "==", true),
    ),
  );
  return snap.docs.map((d) => ({ ...(d.data() as VehicleDoc), id: d.id }));
}

export async function listOwnerVehicles(ownerId: string): Promise<VehicleDoc[]> {
  const snap = await getDocs(
    query(collection(db, "vehicles"), where("ownerId", "==", ownerId)),
  );
  return snap.docs.map((d) => ({ ...(d.data() as VehicleDoc), id: d.id }));
}

export async function listAllVehicles(): Promise<VehicleDoc[]> {
  const snap = await getDocs(collection(db, "vehicles"));
  return snap.docs.map((d) => ({ ...(d.data() as VehicleDoc), id: d.id }));
}

export async function updateVehicleDoc(
  id: string,
  updates: Partial<VehicleDoc>,
): Promise<void> {
  await updateDoc(doc(db, "vehicles", id), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function setVehicleApprovalStatus(
  id: string,
  approvalStatus: ApprovalStatus,
): Promise<void> {
  await updateDoc(doc(db, "vehicles", id), {
    approvalStatus,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteVehicleDoc(id: string): Promise<void> {
  await deleteDoc(doc(db, "vehicles", id));
}

/* ------------------------------------------------------------------ */
/* Bookings & Lifecycle                                                */
/* ------------------------------------------------------------------ */

function datesRange(start: string, days: number): string[] {
  return Array.from({ length: days }, (_, i) => addDays(start, i));
}

export async function createBookingDoc(input: {
  renterId: string;
  renterName: string;
  renterEmail: string;
  renterPhone: string;
  vehicleId: string;
  pickupDate: string;
  returnDate: string;
}): Promise<BookingDoc> {
  const totalDays = inclusiveDays(input.pickupDate, input.returnDate);
  if (totalDays < 1 || totalDays > 30 || input.returnDate < input.pickupDate) {
    throw new Error("Please select valid pickup and return dates (1 to 30 days).");
  }

  const requestedDates = datesRange(input.pickupDate, totalDays);

  return runTransaction(db, async (tx) => {
    const vehicleRef = doc(db, "vehicles", input.vehicleId);
    const vehicleSnap = await tx.get(vehicleRef);
    if (!vehicleSnap.exists()) {
      throw new Error("Vehicle not found.");
    }

    const vehicle = vehicleSnap.data() as VehicleDoc;
    if (vehicle.approvalStatus !== "approved" || !vehicle.availability) {
      throw new Error("This vehicle is not currently available for booking.");
    }

    const bookedSet = new Set(vehicle.bookedDates ?? []);
    if (requestedDates.some((d) => bookedSet.has(d))) {
      throw new Error("Selected dates overlap with an existing confirmed booking.");
    }

    const totalAmount = totalDays * vehicle.dailyPrice;
    const bookingRef = doc(collection(db, "bookings"));
    const bookingData = {
      id: bookingRef.id,
      renterId: input.renterId,
      renterName: input.renterName,
      renterEmail: input.renterEmail,
      renterPhone: input.renterPhone,
      ownerId: vehicle.ownerId,
      ownerName: vehicle.ownerName,
      vehicleId: input.vehicleId,
      vehicleTitle: vehicle.title,
      vehicleImage: vehicle.images?.[0] ?? "/images/vehicle-axio.png",
      pickupDate: input.pickupDate,
      returnDate: input.returnDate,
      totalDays,
      dailyPrice: vehicle.dailyPrice,
      totalAmount,
      bookingStatus: "pending" as BookingWorkflowStatus,
      paymentStatus: "unpaid" as PaymentStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    tx.set(bookingRef, bookingData);

    const notifRef = doc(collection(db, "notifications"));
    tx.set(notifRef, {
      id: notifRef.id,
      userId: vehicle.ownerId,
      title: "New booking request",
      message: `${input.renterName} requested ${vehicle.title} (${input.pickupDate} to ${input.returnDate}).`,
      type: "booking",
      read: false,
      href: "/owner/bookings",
      createdAt: serverTimestamp(),
    });

    return bookingData as unknown as BookingDoc;
  });
}

export async function listRenterBookings(renterId: string): Promise<BookingDoc[]> {
  const snap = await getDocs(
    query(collection(db, "bookings"), where("renterId", "==", renterId)),
  );
  return snap.docs.map((d) => ({ ...(d.data() as BookingDoc), id: d.id }));
}

export async function listOwnerBookings(ownerId: string): Promise<BookingDoc[]> {
  const snap = await getDocs(
    query(collection(db, "bookings"), where("ownerId", "==", ownerId)),
  );
  return snap.docs.map((d) => ({ ...(d.data() as BookingDoc), id: d.id }));
}

export async function listAllBookings(): Promise<BookingDoc[]> {
  const snap = await getDocs(collection(db, "bookings"));
  return snap.docs.map((d) => ({ ...(d.data() as BookingDoc), id: d.id }));
}

export async function updateBookingWorkflow(input: {
  bookingId: string;
  bookingStatus?: BookingWorkflowStatus;
  paymentStatus?: PaymentStatus;
  disputeNote?: string;
}): Promise<void> {
  await runTransaction(db, async (tx) => {
    const bookingRef = doc(db, "bookings", input.bookingId);
    const bookingSnap = await tx.get(bookingRef);
    if (!bookingSnap.exists()) throw new Error("Booking not found.");

    const booking = bookingSnap.data() as BookingDoc;
    const vehicleRef = doc(db, "vehicles", booking.vehicleId);
    const vehicleSnap = await tx.get(vehicleRef);

    const updates: Record<string, FieldValue | string> = {
      updatedAt: serverTimestamp(),
    };
    if (input.bookingStatus) updates.bookingStatus = input.bookingStatus;
    if (input.paymentStatus) updates.paymentStatus = input.paymentStatus;
    if (input.disputeNote !== undefined) updates.disputeNote = input.disputeNote;

    if (vehicleSnap.exists()) {
      const vehicle = vehicleSnap.data() as VehicleDoc;
      const bookingDates = datesRange(booking.pickupDate, booking.totalDays);

      if (input.bookingStatus === "approved" || input.bookingStatus === "active") {
        const existing = new Set(vehicle.bookedDates ?? []);
        for (const d of bookingDates) existing.add(d);
        tx.update(vehicleRef, {
          bookedDates: Array.from(existing),
          updatedAt: serverTimestamp(),
        });
      } else if (
        input.bookingStatus === "cancelled" ||
        input.bookingStatus === "rejected"
      ) {
        const removeSet = new Set(bookingDates);
        const remaining = (vehicle.bookedDates ?? []).filter(
          (d) => !removeSet.has(d),
        );
        tx.update(vehicleRef, {
          bookedDates: remaining,
          updatedAt: serverTimestamp(),
        });
      }
    }

    tx.update(bookingRef, updates);
  });
}

export async function recordBookingPayment(input: {
  bookingId: string;
  paymentMethod: string;
  tranId: string;
  commissionRatePct?: number;
}): Promise<void> {
  const rate = (input.commissionRatePct ?? 15) / 100;

  await runTransaction(db, async (tx) => {
    const bookingRef = doc(db, "bookings", input.bookingId);
    const bookingSnap = await tx.get(bookingRef);
    if (!bookingSnap.exists()) throw new Error("Booking not found.");
    const booking = bookingSnap.data() as BookingDoc;

    const commissionAmount = Math.round(booking.totalAmount * rate);
    const ownerNetAmount = booking.totalAmount - commissionAmount;

    tx.update(bookingRef, {
      bookingStatus: "active",
      paymentStatus: "paid",
      updatedAt: serverTimestamp(),
    });

    const txRef = doc(collection(db, "transactions"));
    tx.set(txRef, {
      id: txRef.id,
      bookingId: booking.id,
      renterId: booking.renterId,
      ownerId: booking.ownerId,
      vehicleId: booking.vehicleId,
      vehicleTitle: booking.vehicleTitle,
      amount: booking.totalAmount,
      commissionAmount,
      ownerNetAmount,
      paymentMethod: input.paymentMethod,
      status: "completed",
      tranId: input.tranId,
      createdAt: serverTimestamp(),
    });

    const notifRef = doc(collection(db, "notifications"));
    tx.set(notifRef, {
      id: notifRef.id,
      userId: booking.ownerId,
      title: "Payment received",
      message: `${booking.renterName} paid ৳${booking.totalAmount} for ${booking.vehicleTitle}.`,
      type: "payment",
      read: false,
      href: "/owner/earnings",
      createdAt: serverTimestamp(),
    });
  });
}

/* ------------------------------------------------------------------ */
/* Favorites (Wishlist)                                                */
/* ------------------------------------------------------------------ */

export async function listRenterFavorites(renterId: string): Promise<FavoriteDoc[]> {
  const snap = await getDocs(
    query(collection(db, "favorites"), where("renterId", "==", renterId)),
  );
  return snap.docs.map((d) => ({ ...(d.data() as FavoriteDoc), id: d.id }));
}

export async function toggleFavorite(
  renterId: string,
  vehicleId: string,
): Promise<boolean> {
  const favId = `${renterId}_${vehicleId}`;
  const favRef = doc(db, "favorites", favId);
  const existing = await getDoc(favRef);
  if (existing.exists()) {
    await deleteDoc(favRef);
    return false;
  }
  await setDoc(favRef, {
    id: favId,
    renterId,
    vehicleId,
    createdAt: serverTimestamp(),
  });
  return true;
}

/* ------------------------------------------------------------------ */
/* Reviews                                                             */
/* ------------------------------------------------------------------ */

export async function createReviewDoc(input: {
  bookingId: string;
  vehicleId: string;
  renterId: string;
  renterName: string;
  ownerId: string;
  rating: number;
  comment: string;
}): Promise<ReviewDoc> {
  const refDoc = await addDoc(collection(db, "reviews"), {
    ...input,
    createdAt: serverTimestamp(),
  });
  return { ...input, id: refDoc.id };
}

export async function listVehicleReviews(vehicleId: string): Promise<ReviewDoc[]> {
  const snap = await getDocs(
    query(collection(db, "reviews"), where("vehicleId", "==", vehicleId)),
  );
  return snap.docs.map((d) => ({ ...(d.data() as ReviewDoc), id: d.id }));
}

/* ------------------------------------------------------------------ */
/* Notifications & Transactions & Settings                             */
/* ------------------------------------------------------------------ */

export async function listUserNotifications(
  userId: string,
): Promise<NotificationDoc[]> {
  const snap = await getDocs(
    query(collection(db, "notifications"), where("userId", "==", userId)),
  );
  return snap.docs.map((d) => ({ ...(d.data() as NotificationDoc), id: d.id }));
}

export async function markNotificationRead(id: string): Promise<void> {
  await updateDoc(doc(db, "notifications", id), { read: true });
}

export async function listOwnerTransactions(
  ownerId: string,
): Promise<TransactionDoc[]> {
  const snap = await getDocs(
    query(collection(db, "transactions"), where("ownerId", "==", ownerId)),
  );
  return snap.docs.map((d) => ({ ...(d.data() as TransactionDoc), id: d.id }));
}

export async function listAllTransactions(): Promise<TransactionDoc[]> {
  const snap = await getDocs(collection(db, "transactions"));
  return snap.docs.map((d) => ({ ...(d.data() as TransactionDoc), id: d.id }));
}

export async function getPlatformSettings(): Promise<PlatformSettingsDoc> {
  const snap = await getDoc(doc(db, "settings", "platform"));
  if (!snap.exists()) {
    return {
      commissionRatePct: 15,
      platformName: "Wheels4Rent",
      supportEmail: "support@wheels4rent.bd",
      payoutCycle: "Weekly · Friday",
    };
  }
  return snap.data() as PlatformSettingsDoc;
}

export async function updatePlatformSettings(
  updates: Partial<PlatformSettingsDoc>,
): Promise<void> {
  await setDoc(
    doc(db, "settings", "platform"),
    {
      ...updates,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export type { UserRole };
