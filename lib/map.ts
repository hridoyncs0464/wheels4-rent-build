import type { Vehicle } from "@/lib/data";

export interface LatLng {
  lat: number;
  lng: number;
}

/** Where the renter is browsing from: Road 27, Banani, Dhaka. */
export const USER_LOCATION: LatLng = { lat: 23.7912, lng: 90.4032 };

/** Neighbourhood centres used to drop each ride onto the map. */
const AREA_COORDINATES: Record<string, LatLng> = {
  Banani: { lat: 23.7936, lng: 90.4065 },
  "Gulshan 2": { lat: 23.7921, lng: 90.4152 },
  Dhanmondi: { lat: 23.7461, lng: 90.3742 },
  Uttara: { lat: 23.8759, lng: 90.3795 },
  "Bashundhara R/A": { lat: 23.8192, lng: 90.4314 },
  Mohammadpur: { lat: 23.7583, lng: 90.362 },
};

export function getVehicleLocation(vehicle: Vehicle): LatLng {
  return AREA_COORDINATES[vehicle.area] ?? USER_LOCATION;
}

/** Great-circle distance in kilometres. */
export function distanceInKm(a: LatLng, b: LatLng): number {
  const toRad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * toRad;
  const dLng = (b.lng - a.lng) * toRad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * toRad) * Math.cos(b.lat * toRad) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** "0.6 km" close to you, "12 km" further out. */
export function formatDistance(km: number): string {
  return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`;
}
