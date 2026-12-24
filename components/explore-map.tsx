"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Bike, Car, List, Search, SearchX, Star, X } from "lucide-react";
import type { Vehicle, VehicleType } from "@/lib/data";
import { formatBDT } from "@/lib/format";
import { USER_LOCATION, distanceInKm, formatDistance, getVehicleLocation } from "@/lib/map";
import { matchesQuery } from "@/lib/vehicle-search";
import { cn } from "@/lib/utils";

function MapLoading() {
  return (
    <div
      aria-busy="true"
      className="flex h-96 w-full items-center justify-center rounded-card border border-border-subtle bg-card shadow-card sm:h-[420px]"
    >
      <p className="text-body-sm text-muted">Loading map…</p>
    </div>
  );
}

const ExploreMapCanvas = dynamic(
  () => import("@/components/explore-map-canvas").then((mod) => mod.ExploreMapCanvas),
  { ssr: false, loading: () => <MapLoading /> },
);

type TypeFilter = "all" | VehicleType;

const TYPE_CHIPS: { value: TypeFilter; label: string; icon?: typeof Car }[] = [
  { value: "all", label: "All" },
  { value: "car", label: "Cars", icon: Car },
  { value: "bike", label: "Bikes", icon: Bike },
];

const chipBase =
  "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-label-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page";
const chipActive = "bg-lime text-on-lime";
const chipIdle = "border border-border-subtle bg-card text-navy hover:bg-lime-soft";

export function ExploreMap({
  vehicles,
  query,
  onQueryChange,
  type,
  onTypeChange,
  onShowList,
  onResetFilters,
}: {
  vehicles: Vehicle[];
  query: string;
  onQueryChange: (value: string) => void;
  type: TypeFilter;
  onTypeChange: (value: TypeFilter) => void;
  onShowList: () => void;
  onResetFilters: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visible = useMemo(
    () =>
      vehicles.filter(
        (vehicle) => (type === "all" || vehicle.type === type) && matchesQuery(vehicle, query),
      ),
    [vehicles, type, query],
  );

  const selected = visible.find((vehicle) => vehicle.id === selectedId) ?? visible[0];
  const selectedDistance = selected
    ? formatDistance(distanceInKm(USER_LOCATION, getVehicleLocation(selected)))
    : "";

  return (
    <div className="flex flex-col gap-3">
      <section aria-label="Search nearby rides on map" className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="relative flex min-w-0 flex-1 items-center">
            <label htmlFor="map-search" className="sr-only">
              Search location or vehicle
            </label>
            <Search
              className="pointer-events-none absolute left-4 size-5 text-muted"
              aria-hidden="true"
            />
            <input
              id="map-search"
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search Banani, Axio, R15..."
              autoComplete="off"
              className={cn(
                "w-full rounded-full border border-border-subtle bg-card py-2.5 pl-11 text-body-md text-navy shadow-card placeholder:text-muted focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy focus:ring-offset-2 focus:ring-offset-page",
                query ? "pr-10" : "pr-3",
              )}
            />
            {query ? (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label="Clear search"
                className="absolute right-2 inline-flex size-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-page hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onShowList}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border-subtle bg-card px-3.5 py-2.5 text-label-sm font-medium text-navy shadow-card transition-colors duration-150 hover:bg-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
          >
            <List className="size-[18px]" aria-hidden="true" />
            List
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Filter map pins by type"
            className="flex items-center gap-1"
          >
            {TYPE_CHIPS.map((chip) => {
              const Icon = chip.icon;
              return (
                <button
                  key={chip.value}
                  type="button"
                  onClick={() => onTypeChange(chip.value)}
                  aria-pressed={type === chip.value}
                  className={cn(chipBase, type === chip.value ? chipActive : chipIdle)}
                >
                  {Icon ? <Icon className="size-[15px]" aria-hidden="true" /> : null}
                  {chip.label}
                </button>
              );
            })}
          </div>
          <span
            aria-live="polite"
            className="shrink-0 text-label-sm font-medium tabular-nums text-navy-muted"
          >
            {visible.length} nearby
          </span>
        </div>
      </section>

      <section aria-label="Interactive nearby vehicle map" className="relative">
        <ExploreMapCanvas
          vehicles={visible}
          selectedId={selected?.id ?? null}
          onSelect={setSelectedId}
        />

        {visible.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-card bg-card/90 p-4 text-center backdrop-blur-sm">
            <span className="flex size-12 items-center justify-center rounded-full bg-page text-navy">
              <SearchX className="size-6" aria-hidden="true" />
            </span>
            <h2 className="font-display text-title-md font-semibold text-navy">
              No rides on the map match
            </h2>
            <p className="max-w-xs text-pretty text-body-sm text-muted">
              Try another area or model, or reset your filters to see every ride.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-1 inline-flex items-center justify-center rounded-full bg-lime px-4 py-2 text-label-sm font-semibold text-on-lime transition-colors hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              Reset filters
            </button>
          </div>
        ) : null}
      </section>

      {selected ? (
        <article className="flex flex-col gap-2 rounded-card bg-card p-4 shadow-card">
          <div className="flex items-center gap-3">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-field bg-page sm:w-24">
              <Image
                src={selected.image}
                alt={selected.imageAlt}
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-1">
                <h2 className="text-balance font-display text-title-md font-semibold text-navy">
                  {selected.title}
                </h2>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-lime px-2 py-0.5 text-label-sm font-medium tabular-nums text-on-lime">
                  {selected.rating.toFixed(1)}
                  <Star className="size-3 fill-on-lime text-on-lime" aria-hidden="true" />
                  <span className="sr-only">out of 5</span>
                </span>
              </div>
              <p className="mt-0.5 text-pretty text-body-sm text-muted">
                <span className="tabular-nums">{selectedDistance} away</span> · {selected.area},{" "}
                {selected.city} · {selected.transmission}
              </p>
              <p className="mt-1 font-display text-title-md font-semibold tabular-nums text-navy">
                {formatBDT(selected.pricePerDay)}{" "}
                <span className="font-sans text-body-sm font-normal text-muted">/ day</span>
              </p>
            </div>
          </div>
          <Link
            href={`/vehicles/${selected.id}`}
            className="inline-flex w-full items-center justify-center rounded-full bg-lime px-4 py-2.5 text-label-lg font-semibold text-on-lime transition-colors duration-150 hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            Book this ride
          </Link>
        </article>
      ) : null}
    </div>
  );
}
