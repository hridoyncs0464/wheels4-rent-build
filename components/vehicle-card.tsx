import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { Vehicle } from "@/lib/data";
import { formatBDT } from "@/lib/format";

export function VehicleCard({
  vehicle,
  priority = false,
  sizes = "(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw",
}: {
  vehicle: Vehicle;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <Link
      href={`/vehicles/${vehicle.id}`}
      className="group flex h-full flex-col gap-3 rounded-card bg-card p-3 text-on-card shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
    >
      <div className="relative h-44 w-full overflow-hidden rounded-field bg-page sm:h-48">
        <Image
          src={vehicle.image}
          alt={vehicle.imageAlt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-navy/90 px-2.5 py-1 text-label-sm font-medium text-on-navy backdrop-blur-sm">
          <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
          {vehicle.category}
        </span>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-navy px-2.5 py-1 text-label-sm font-medium tabular-nums text-on-navy">
          <Star className="size-3.5 fill-lime text-lime" aria-hidden="true" />
          <span className="sr-only">Rated </span>
          {vehicle.rating.toFixed(1)}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-0.5 px-1">
        <h3 className="font-display text-title-md font-semibold text-on-card">{vehicle.title}</h3>
        <p className="text-body-sm text-muted">
          {vehicle.area}, {vehicle.city} · {vehicle.transmission} · {vehicle.fuelType}
        </p>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border-subtle px-1 pt-3">
        <p className="font-display text-title-md font-semibold tabular-nums text-on-card">
          {formatBDT(vehicle.pricePerDay)}
          <span className="text-body-sm font-normal text-muted"> / day</span>
        </p>
        <span className="rounded-full bg-page px-3.5 py-1.5 text-label-sm font-semibold text-navy transition-colors duration-150 group-hover:bg-lime">
          View details
        </span>
      </div>
    </Link>
  );
}
