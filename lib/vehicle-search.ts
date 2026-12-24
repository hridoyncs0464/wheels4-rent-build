import { getZone, type Vehicle } from "@/lib/data";

/** Lower-case haystack for matching a ride by model, brand, area, zone or body type. */
export function vehicleSearchText(vehicle: Vehicle): string {
  const zoneName = getZone(vehicle.zoneId)?.name ?? "";
  const bodyType =
    vehicle.type === "car" ? "car cars sedan suv" : "bike bikes scooter motorbike motorcycle";
  return [
    vehicle.title,
    vehicle.brand,
    vehicle.model,
    vehicle.category,
    vehicle.area,
    vehicle.city,
    zoneName,
    vehicle.fuelType,
    vehicle.transmission,
    bodyType,
  ]
    .join(" ")
    .toLowerCase();
}

/** True when every word in the query appears in the ride's search text. */
export function matchesQuery(vehicle: Vehicle, query: string): boolean {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = vehicleSearchText(vehicle);
  return tokens.every((token) => haystack.includes(token));
}
