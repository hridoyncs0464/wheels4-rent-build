"use client";

import { useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { ExploreClient } from "@/components/explore-client";
import type { Vehicle } from "@/lib/data";
import { listApprovedVehicles } from "@/lib/firestore";
import { getRenterNav } from "@/lib/nav";
import type { VehicleDoc } from "@/lib/types";

function mapToExploreVehicle(v: VehicleDoc): Vehicle {
  return {
    id: v.id,
    title: v.title,
    brand: v.brand,
    model: v.model,
    year: v.year,
    category: (v.category as Vehicle["category"]) || "Sedan",
    type: v.type,
    city: v.city || "Dhaka",
    area: v.area || v.location || "Dhaka",
    zoneId: v.zoneId || "banani-gulshan",
    pickupAddress: v.pickupAddress || v.location,
    pricePerDay: v.dailyPrice,
    fuelType: v.fuelType || "Octane",
    transmission: v.transmission || "Automatic",
    seats: v.seats || 4,
    rating: v.rating || 5.0,
    reviewCount: v.reviewCount || 0,
    features: ["documents", "insurance"],
    image: v.images?.[0] || "/images/vehicle-axio.png",
    imageAlt: `${v.title} in ${v.city || "Dhaka"}`,
    description: v.description,
    owner: {
      name: v.ownerName,
      phone: v.ownerPhone || "",
      since: "2026",
    },
    bookedDates: v.bookedDates || [],
  };
}

export default function RenterExplorePage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listApprovedVehicles()
      .then((docs) => {
        setVehicles(docs.map(mapToExploreVehicle));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <RoleGuard allowedRoles={["renter"]}>
      <DashboardShell
        role="Renter"
        navLabel="Renter dashboard navigation"
        items={getRenterNav("explore")}
      >
        {loading ? (
          <div className="h-64 animate-pulse rounded-card bg-card shadow-card" />
        ) : (
          <ExploreClient
            vehicles={vehicles}
            initial={{
              q: "",
              category: "",
              type: "all",
              city: "all",
              zone: "",
              start: "",
              end: "",
              view: "list",
            }}
          />
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
