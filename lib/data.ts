export type VehicleCategory = "Scooter" | "Motorbike" | "Sedan" | "SUV";
export type VehicleType = "bike" | "car";
export type Transmission = "Automatic" | "Manual";
export type FeatureKey =
  | "ac"
  | "helmet"
  | "fuel"
  | "documents"
  | "insurance"
  | "bluetooth"
  | "phoneMount";

export interface Vehicle {
  id: string;
  title: string;
  brand: string;
  model: string;
  year: number;
  category: VehicleCategory;
  type: VehicleType;
  city: string;
  area: string;
  zoneId: string;
  pickupAddress: string;
  pricePerDay: number;
  fuelType: string;
  transmission: Transmission;
  seats: number;
  rating: number;
  reviewCount: number;
  features: FeatureKey[];
  image: string;
  imageAlt: string;
  description: string;
  owner: { name: string; phone: string; since: string };
  /** Dates already held by an approved or paid booking. */
  bookedDates: string[];
}

export const PLATFORM = {
  name: "Wheels4Rent",
  commissionRate: 0.15,
  commissionRatePct: 15,
  payoutCycle: "Weekly · Friday",
  currency: "BDT (৳)",
  timezone: "Asia/Dhaka (UTC+6)",
  cities: ["Dhaka", "Chattogram", "Sylhet", "Cox's Bazar"],
};

/** Deterministic "today" for the December 2026 demo dataset. */
export const TODAY = "2026-12-24";
export const BOOKING_WINDOW_DAYS = 14;

export const FEATURE_LABELS: Record<FeatureKey, string> = {
  ac: "Air conditioning",
  helmet: "Helmet included",
  fuel: "Fuel included",
  documents: "Registration papers",
  insurance: "Trip insurance",
  bluetooth: "Bluetooth audio",
  phoneMount: "Phone mount",
};

export const CATEGORIES: { name: VehicleCategory; type: VehicleType; blurb: string }[] = [
  { name: "Scooter", type: "bike", blurb: "Easy automatic city runabouts" },
  { name: "Motorbike", type: "bike", blurb: "Sport and commuter bikes" },
  { name: "Sedan", type: "car", blurb: "Comfortable four-door rides" },
  { name: "SUV", type: "car", blurb: "Extra space and ride height" },
];

export const ZONES: {
  id: string;
  name: string;
  blurb: string;
  image: string;
  imageAlt: string;
}[] = [
  {
    id: "banani-gulshan",
    name: "Banani–Gulshan",
    blurb: "Embassy roads, cafés and quick airport access",
    image: "/images/zone-banani.png",
    imageAlt: "Tree-lined residential avenue in Banani, Dhaka",
  },
  {
    id: "dhanmondi-mohammadpur",
    name: "Dhanmondi–Mohammadpur",
    blurb: "Lakeside roads, universities and budget-friendly rides",
    image: "/images/zone-dhanmondi.png",
    imageAlt: "Lakeside walkway at Dhanmondi Lake during golden hour",
  },
  {
    id: "uttara-bashundhara",
    name: "Uttara–Bashundhara",
    blurb: "Wide planned avenues near the airport",
    image: "/images/zone-uttara.png",
    imageAlt: "Wide planned residential avenue in Uttara, Dhaka",
  },
];

const RASHED = { name: "Rashed Karim", phone: "+880 1711-004821", since: "2024" };

export const VEHICLES: Vehicle[] = [
  {
    id: "toyota-axio-hybrid-2019",
    title: "Toyota Axio Hybrid 2019",
    brand: "Toyota",
    model: "Axio Hybrid",
    year: 2019,
    category: "Sedan",
    type: "car",
    city: "Dhaka",
    area: "Banani",
    zoneId: "banani-gulshan",
    pickupAddress: "Road 11, Block C, Banani, Dhaka 1213",
    pricePerDay: 3800,
    fuelType: "Octane",
    transmission: "Automatic",
    seats: 5,
    rating: 4.9,
    reviewCount: 128,
    features: ["ac", "fuel", "documents", "insurance"],
    image: "/images/vehicle-axio.png",
    imageAlt: "Silver Toyota Axio Hybrid 2019 sedan parked on a clean paved street",
    description:
      "A quiet, fuel-efficient hybrid sedan for city days and airport runs. Non-smoking cabin, cool air conditioning and a boot that fits two large suitcases plus hand luggage.",
    owner: RASHED,
    bookedDates: ["2026-12-26", "2026-12-27", "2026-12-28"],
  },
  {
    id: "yamaha-r15-v4",
    title: "Yamaha R15 V4",
    brand: "Yamaha",
    model: "R15 V4",
    year: 2023,
    category: "Motorbike",
    type: "bike",
    city: "Dhaka",
    area: "Dhanmondi",
    zoneId: "dhanmondi-mohammadpur",
    pickupAddress: "House 42, Road 12, Dhanmondi 27, Dhaka 1209",
    pricePerDay: 1150,
    fuelType: "Octane",
    transmission: "Manual",
    seats: 2,
    rating: 4.8,
    reviewCount: 86,
    features: ["helmet", "fuel", "documents", "insurance"],
    image: "/images/vehicle-r15.png",
    imageAlt: "Matte dark navy Yamaha R15 V4 sport motorcycle parked in a modern courtyard",
    description:
      "A well-kept sport bike that is equally happy on the Gulshan flyover and a weekend run to Gazipur. Two clean helmets and a phone mount are included with every booking.",
    owner: RASHED,
    bookedDates: ["2026-12-24", "2026-12-25"],
  },
  {
    id: "honda-vezel-rs-2020",
    title: "Honda Vezel RS 2020",
    brand: "Honda",
    model: "Vezel RS",
    year: 2020,
    category: "SUV",
    type: "car",
    city: "Dhaka",
    area: "Uttara",
    zoneId: "uttara-bashundhara",
    pickupAddress: "Sector 7, Road 14, Uttara, Dhaka 1230",
    pricePerDay: 5200,
    fuelType: "Hybrid",
    transmission: "Automatic",
    seats: 5,
    rating: 4.9,
    reviewCount: 73,
    features: ["ac", "fuel", "documents", "insurance"],
    image: "/images/vehicle-vezel.png",
    imageAlt: "Metallic dark gray Honda Vezel RS 2020 compact SUV on a residential street",
    description:
      "A smooth hybrid crossover with plenty of legroom, a high seating position and a large boot. Ideal for family trips, airport pickups and long drives to Cox's Bazar.",
    owner: RASHED,
    bookedDates: [],
  },
  {
    id: "toyota-premio-fex-2020",
    title: "Toyota Premio F-EX 2020",
    brand: "Toyota",
    model: "Premio F-EX",
    year: 2020,
    category: "Sedan",
    type: "car",
    city: "Dhaka",
    area: "Gulshan 2",
    zoneId: "banani-gulshan",
    pickupAddress: "Road 55, Gulshan 2, Dhaka 1212",
    pricePerDay: 4500,
    fuelType: "Octane",
    transmission: "Automatic",
    seats: 5,
    rating: 5.0,
    reviewCount: 54,
    features: ["ac", "fuel", "documents", "insurance", "bluetooth"],
    image: "/images/vehicle-premio.png",
    imageAlt: "Pearl white Toyota Premio F-EX 2020 sedan on a quiet tree-lined street",
    description:
      "Our most-loved executive sedan: spotless interior, chilled rear seats and a quiet ride. Popular with guests heading to wedding programmes and corporate meetings.",
    owner: { name: "Salma Akter", phone: "+880 1913-774210", since: "2025" },
    bookedDates: [],
  },
  {
    id: "honda-dio-110",
    title: "Honda Dio 110",
    brand: "Honda",
    model: "Dio 110",
    year: 2022,
    category: "Scooter",
    type: "bike",
    city: "Dhaka",
    area: "Bashundhara R/A",
    zoneId: "uttara-bashundhara",
    pickupAddress: "Block C, Gate 3, Bashundhara R/A, Dhaka 1229",
    pricePerDay: 650,
    fuelType: "Octane",
    transmission: "Automatic",
    seats: 2,
    rating: 4.7,
    reviewCount: 64,
    features: ["helmet", "fuel", "documents", "phoneMount"],
    image: "/images/vehicle-dio.png",
    imageAlt: "White and red 110cc step-through scooter parked beside a green hedge",
    description:
      "The easiest way to beat Dhaka traffic. Twist-and-go automatic scooter with a phone mount, under-seat storage and a comfortable pillion seat.",
    owner: { name: "Imran Hossain", phone: "+880 1614-882300", since: "2025" },
    bookedDates: ["2026-12-27", "2026-12-28"],
  },
  {
    id: "yamaha-fz-s-fi-v3",
    title: "Yamaha FZ-S FI V3",
    brand: "Yamaha",
    model: "FZ-S FI V3",
    year: 2022,
    category: "Motorbike",
    type: "bike",
    city: "Dhaka",
    area: "Mohammadpur",
    zoneId: "dhanmondi-mohammadpur",
    pickupAddress: "Block D, Mohammadpur, Dhaka 1207",
    pricePerDay: 950,
    fuelType: "Octane",
    transmission: "Manual",
    seats: 2,
    rating: 4.6,
    reviewCount: 41,
    features: ["helmet", "fuel", "documents"],
    image: "/images/vehicle-fzs.png",
    imageAlt: "Matte blue Yamaha FZ-S FI V3 motorcycle on a city street in evening light",
    description:
      "A comfortable commuter bike with upright seating and confident brakes. A great pick for long errands or exploring the city without spending much.",
    owner: { name: "Tanvir Ahmed", phone: "+880 1812-443920", since: "2026" },
    bookedDates: [],
  },
];

export const FEATURED_VEHICLE_IDS = VEHICLES.slice(0, 4).map((vehicle) => vehicle.id);

export function getVehicle(id: string): Vehicle | undefined {
  return VEHICLES.find((vehicle) => vehicle.id === id);
}

export function getFeaturedVehicles(): Vehicle[] {
  return FEATURED_VEHICLE_IDS.map((id) => getVehicle(id)).filter(
    (vehicle): vehicle is Vehicle => Boolean(vehicle),
  );
}

export function getZone(zoneId: string) {
  return ZONES.find((zone) => zone.id === zoneId);
}

export function getZoneVehicleCount(zoneId: string): number {
  return VEHICLES.filter((vehicle) => vehicle.zoneId === zoneId).length;
}

export function getCategoryCount(category: VehicleCategory): number {
  return VEHICLES.filter((vehicle) => vehicle.category === category).length;
}

export function getCategoryMinPrice(category: VehicleCategory): number {
  return Math.min(
    ...VEHICLES.filter((vehicle) => vehicle.category === category).map(
      (vehicle) => vehicle.pricePerDay,
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Renter                                                              */
/* ------------------------------------------------------------------ */

export type BookingStatus = "approved" | "paid" | "pending" | "completed" | "cancelled";
export type BookingGroup = "action" | "pending" | "completed";

export interface Booking {
  id: string;
  vehicleId: string;
  status: BookingStatus;
  start: string;
  end: string;
  days: number;
  total: number;
  /** Remaining time to pay after owner approval (seconds). */
  expiresInSeconds?: number;
  reviewPending?: boolean;
}

export const RENTER = {
  name: "Tariq Hasan",
  firstName: "Tariq",
  initials: "TH",
  email: "tariq.hasan@example.com",
  phone: "+880 1711-002233",
  city: "Dhaka",
  licence: {
    number: "DL-DHK-904821",
    status: "Verified",
    expires: "Dec 2029",
    uploaded: "Nov 2025",
  },
};

export const RENTER_BOOKINGS: Booking[] = [
  {
    id: "W4R-2048",
    vehicleId: "toyota-axio-hybrid-2019",
    status: "approved",
    start: "2026-12-26",
    end: "2026-12-28",
    days: 3,
    total: 11400,
    expiresInSeconds: 102 * 60,
  },
  {
    id: "W4R-2041",
    vehicleId: "yamaha-r15-v4",
    status: "paid",
    start: "2026-12-24",
    end: "2026-12-25",
    days: 2,
    total: 2300,
  },
  {
    id: "W4R-2052",
    vehicleId: "honda-vezel-rs-2020",
    status: "pending",
    start: "2027-01-02",
    end: "2027-01-03",
    days: 2,
    total: 10400,
  },
  {
    id: "W4R-1984",
    vehicleId: "toyota-premio-fex-2020",
    status: "completed",
    start: "2026-12-12",
    end: "2026-12-13",
    days: 2,
    total: 9000,
    reviewPending: true,
  },
];

export const RENTER_STATS = {
  activeTrips: 2,
  paidTrips: 1,
  approvedTrips: 1,
  totalSpent: 20400,
  totalTrips: 4,
  reviewsGiven: 3,
  pendingReviews: 1,
};

export const RECENT_PAYMENTS = [
  { id: "pay-1", vehicle: "Yamaha R15 V4", date: "Dec 23", amount: 2300 },
  { id: "pay-2", vehicle: "Toyota Premio F-EX", date: "Dec 11", amount: 9000 },
];

/* ------------------------------------------------------------------ */
/* Owner                                                               */
/* ------------------------------------------------------------------ */

export const OWNER = { name: "Rashed Karim", firstName: "Rashed", initials: "RK" };

export const OWNER_STATS = {
  netEarnings: 68850,
  pendingPayout: 12750,
  activeVehicles: 3,
  netSharePct: 85,
  commissionPct: 15,
  momChangePct: 18,
};

export const OWNER_EARNINGS = [
  { month: "Jul", amount: 31000 },
  { month: "Aug", amount: 34000 },
  { month: "Sep", amount: 32500 },
  { month: "Oct", amount: 46000 },
  { month: "Nov", amount: 58000 },
  { month: "Dec", amount: 68850 },
];

export const OWNER_VEHICLE_IDS = [
  "toyota-axio-hybrid-2019",
  "yamaha-r15-v4",
  "honda-vezel-rs-2020",
];

export interface OwnerRequest {
  id: string;
  vehicleId: string;
  renter: string;
  start: string;
  end: string;
  days: number;
  total: number;
}

export const OWNER_REQUESTS: OwnerRequest[] = [
  {
    id: "req-1",
    vehicleId: "honda-vezel-rs-2020",
    renter: "Nabil H.",
    start: "2027-01-02",
    end: "2027-01-03",
    days: 2,
    total: 10400,
  },
  {
    id: "req-2",
    vehicleId: "toyota-axio-hybrid-2019",
    renter: "Sadia R.",
    start: "2027-01-03",
    end: "2027-01-04",
    days: 2,
    total: 7600,
  },
];

/* ------------------------------------------------------------------ */
/* Admin                                                               */
/* ------------------------------------------------------------------ */

export const ADMIN_STATS = {
  grossVolume: 482000,
  paidBookings: 142,
  commission: 72300,
  commissionRatePct: 15,
  pendingPayouts: 38400,
  ownersDue: 11,
  activeUsers: 348,
  owners: 64,
  renters: 284,
  pendingApprovals: 7,
};

export const ADMIN_REVENUE = [
  { month: "Jul", gmv: 52000, fee: 7800 },
  { month: "Aug", gmv: 61000, fee: 9150 },
  { month: "Sep", gmv: 67000, fee: 10050 },
  { month: "Oct", gmv: 79000, fee: 11850 },
  { month: "Nov", gmv: 98000, fee: 14700 },
  { month: "Dec", gmv: 125000, fee: 18750 },
];

export const OWNER_APPLICATIONS = [
  {
    id: "app-1",
    name: "Sadia Rahman",
    area: "Dhanmondi, Dhaka",
    licence: "DL-DHK-771204",
    submitted: "Dec 23",
  },
  {
    id: "app-2",
    name: "Nabil Hasan",
    area: "Uttara, Dhaka",
    licence: "DL-DHK-665018",
    submitted: "Dec 22",
  },
  {
    id: "app-3",
    name: "Farhan Chowdhury",
    area: "Gulshan 1, Dhaka",
    licence: "DL-DHK-903411",
    submitted: "Dec 21",
  },
  {
    id: "app-4",
    name: "Mim Akter",
    area: "Chattogram",
    licence: "DL-CTG-118932",
    submitted: "Dec 20",
  },
];

export const VEHICLE_APPROVALS = [
  {
    id: "veh-1",
    title: "Suzuki Gixxer SF 155",
    owner: "Imran Hossain",
    area: "Mohammadpur, Dhaka",
    category: "Motorbike",
    pricePerDay: 1050,
  },
  {
    id: "veh-2",
    title: "Toyota Corolla X 2018",
    owner: "Salma Akter",
    area: "Gulshan 2, Dhaka",
    category: "Sedan",
    pricePerDay: 4200,
  },
  {
    id: "veh-3",
    title: "Honda Vezel Z Sensing 2019",
    owner: "Karim Rahman",
    area: "Uttara, Dhaka",
    category: "SUV",
    pricePerDay: 5100,
  },
];

export const REFUND_REQUESTS = [
  {
    id: "ref-1",
    bookingRef: "#W4R-2019",
    amount: 7600,
    note: "Renter cancelled 18 hours before pickup",
    requested: "Dec 23",
  },
];

export const ADMIN_PAYOUTS = [
  {
    id: "po-1",
    owner: "Rashed Karim",
    amount: 12750,
    note: "Weekly cycle · Dec 26",
    status: "Pending",
  },
  {
    id: "po-2",
    owner: "Salma Akter",
    amount: 9400,
    note: "Weekly cycle · Dec 26",
    status: "Processing",
  },
  {
    id: "po-3",
    owner: "Imran Hossain",
    amount: 6200,
    note: "Paid via bKash · Dec 19",
    status: "Paid",
  },
];

/** Payment hold window after an owner approves a request. */
export const PAYMENT_WINDOW_HOURS = 2;
