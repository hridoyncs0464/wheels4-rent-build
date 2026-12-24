import { NextResponse, type NextRequest } from "next/server";
import { getReadyDb, jsonError } from "@/lib/api-helpers";
import type { Vehicle } from "@/lib/data";

export async function GET(request: NextRequest) {
  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const params = request.nextUrl.searchParams;
  const query: Record<string, unknown> = {};

  const city = params.get("city")?.trim();
  const category = params.get("category")?.trim();
  const type = params.get("type")?.trim();
  const zoneId = params.get("zoneId")?.trim();
  const q = params.get("q")?.trim();

  if (city) query.city = { $regex: `^${city}$`, $options: "i" };
  if (category) query.category = { $regex: `^${category}$`, $options: "i" };
  if (type) query.type = type;
  if (zoneId) query.zoneId = zoneId;
  if (q) {
    query.$or = [
      { title: { $regex: q, $options: "i" } },
      { brand: { $regex: q, $options: "i" } },
      { area: { $regex: q, $options: "i" } },
      { city: { $regex: q, $options: "i" } },
    ];
  }

  const vehicles = await ready.db
    .collection<Vehicle>("vehicles")
    .find(query, { projection: { _id: 0 } })
    .toArray();

  return NextResponse.json({ ok: true, vehicles });
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const city = typeof body.city === "string" ? body.city.trim() : "";
  const area = typeof body.area === "string" ? body.area.trim() : "";
  const pricePerDay = Number(body.pricePerDay);

  if (!title || !city || !area || !Number.isFinite(pricePerDay) || pricePerDay <= 0) {
    return jsonError(
      "title, city, area, and a positive pricePerDay are required.",
      400,
    );
  }

  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const id =
    typeof body.id === "string" && body.id.trim()
      ? body.id.trim()
      : `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;

  const vehicle: Vehicle = {
    id,
    title,
    brand: typeof body.brand === "string" ? body.brand.trim() : title.split(" ")[0],
    model: typeof body.model === "string" ? body.model.trim() : title,
    year: Number(body.year) || 2024,
    category: (body.category as Vehicle["category"]) || "Sedan",
    type: body.type === "bike" ? "bike" : "car",
    city,
    area,
    zoneId: typeof body.zoneId === "string" ? body.zoneId : "banani-gulshan",
    pickupAddress:
      typeof body.pickupAddress === "string"
        ? body.pickupAddress
        : `${area}, ${city}`,
    pricePerDay,
    fuelType: typeof body.fuelType === "string" ? body.fuelType : "Octane",
    transmission: body.transmission === "Manual" ? "Manual" : "Automatic",
    seats: Number(body.seats) || 4,
    rating: 5.0,
    reviewCount: 0,
    features: Array.isArray(body.features)
      ? (body.features as Vehicle["features"])
      : ["documents", "insurance"],
    image:
      typeof body.image === "string"
        ? body.image
        : "/images/vehicle-axio.png",
    imageAlt:
      typeof body.imageAlt === "string" ? body.imageAlt : `${title} in ${city}`,
    description:
      typeof body.description === "string"
        ? body.description
        : `${title} available for rent in ${area}, ${city}.`,
    owner:
      typeof body.owner === "object" && body.owner !== null
        ? (body.owner as Vehicle["owner"])
        : { name: "Rashed Karim", phone: "+880 1711-004821", since: "2024" },
    bookedDates: Array.isArray(body.bookedDates)
      ? (body.bookedDates as string[])
      : [],
  };

  await ready.db.collection("vehicles").insertOne({ ...vehicle });
  return NextResponse.json({ ok: true, vehicle }, { status: 201 });
}
