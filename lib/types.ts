import type { Timestamp } from "firebase/firestore";

export type UserRole = "admin" | "owner" | "renter";
export type AccountStatus = "active" | "suspended";
export type ApprovalStatus = "pending" | "approved" | "rejected";
export type BookingWorkflowStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "active"
  | "completed"
  | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "refunded";

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  photoURL: string;
  status: AccountStatus;
  city?: string;
  licenceNumber?: string;
  createdAt?: Timestamp | string | null;
  updatedAt?: Timestamp | string | null;
}

export interface VehicleDoc {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  title: string;
  brand: string;
  model: string;
  year: number;
  category: "Scooter" | "Motorbike" | "Sedan" | "SUV" | string;
  type: "bike" | "car";
  registrationNumber: string;
  description: string;
  dailyPrice: number;
  location: string;
  city: string;
  area: string;
  zoneId: string;
  pickupAddress: string;
  transmission: "Automatic" | "Manual";
  fuelType: string;
  seats: number;
  images: string[];
  availability: boolean;
  approvalStatus: ApprovalStatus;
  bookedDates: string[];
  rating: number;
  reviewCount: number;
  createdAt?: Timestamp | string | null;
  updatedAt?: Timestamp | string | null;
}

export interface BookingDoc {
  id: string;
  renterId: string;
  renterName: string;
  renterEmail: string;
  renterPhone: string;
  ownerId: string;
  ownerName?: string;
  vehicleId: string;
  vehicleTitle: string;
  vehicleImage: string;
  pickupDate: string;
  returnDate: string;
  totalDays: number;
  dailyPrice: number;
  totalAmount: number;
  bookingStatus: BookingWorkflowStatus;
  paymentStatus: PaymentStatus;
  disputeNote?: string;
  createdAt?: Timestamp | string | null;
  updatedAt?: Timestamp | string | null;
}

export interface ReviewDoc {
  id: string;
  bookingId: string;
  vehicleId: string;
  renterId: string;
  renterName: string;
  ownerId: string;
  rating: number;
  comment: string;
  createdAt?: Timestamp | string | null;
}

export interface FavoriteDoc {
  id: string;
  renterId: string;
  vehicleId: string;
  createdAt?: Timestamp | string | null;
}

export interface NotificationDoc {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "booking" | "payment" | "approval" | "system";
  read: boolean;
  href?: string;
  createdAt?: Timestamp | string | null;
}

export interface TransactionDoc {
  id: string;
  bookingId: string;
  renterId: string;
  ownerId: string;
  vehicleId: string;
  vehicleTitle: string;
  amount: number;
  commissionAmount: number;
  ownerNetAmount: number;
  paymentMethod: string;
  status: "pending" | "completed" | "refunded";
  tranId: string;
  createdAt?: Timestamp | string | null;
}

export interface PlatformSettingsDoc {
  commissionRatePct: number;
  platformName: string;
  supportEmail: string;
  payoutCycle: string;
  updatedAt?: Timestamp | string | null;
}
