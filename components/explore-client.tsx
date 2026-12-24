"use client";

import { useId, useMemo, useState } from "react";
import {
  Bike,
  Car,
  ChevronDown,
  ListFilter,
  Map as MapIcon,
  Search,
  SearchX,
  X,
} from "lucide-react";
import { ExploreMap } from "@/components/explore-map";
import { VehicleCard } from "@/components/vehicle-card";
import {
  CATEGORIES,
  PLATFORM,
  ZONES,
  getZone,
  type Transmission,
  type Vehicle,
  type VehicleCategory,
  type VehicleType,
} from "@/lib/data";
import { formatRange, inclusiveDays, isValidISODate } from "@/lib/format";
import { matchesQuery } from "@/lib/vehicle-search";
import { cn } from "@/lib/utils";

type TypeFilter = "all" | VehicleType;
type SortKey = "recommended" | "price-asc" | "price-desc" | "rating" | "newest";
export type ExploreView = "list" | "map";

export interface ExploreInitial {
  q: string;
  category: VehicleCategory | "";
  type: TypeFilter;
  city: string;
  zone: string;
  start: string;
  end: string;
  view: ExploreView;
}

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "newest", label: "Newest model year" },
];

const MAX_PRICE_OPTIONS = [
  { value: "all", label: "Any price" },
  { value: "1000", label: "Up to ৳1,000" },
  { value: "1500", label: "Up to ৳1,500" },
  { value: "4000", label: "Up to ৳4,000" },
  { value: "6000", label: "Up to ৳6,000" },
];

function sortVehicles(list: Vehicle[], sort: SortKey): Vehicle[] {
  const copy = [...list];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.pricePerDay - b.pricePerDay);
    case "price-desc":
      return copy.sort((a, b) => b.pricePerDay - a.pricePerDay);
    case "rating":
      return copy.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case "newest":
      return copy.sort((a, b) => b.year - a.year || b.rating - a.rating);
    default:
      return copy;
  }
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label-sm font-medium text-navy">
        {label}
      </label>
      <span className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full appearance-none rounded-full border border-border-subtle bg-page py-2.5 pl-4 pr-9 text-body-sm text-navy transition-colors focus:border-navy focus:bg-card focus:outline-none focus:ring-2 focus:ring-navy focus:ring-offset-2 focus:ring-offset-page"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
      </span>
    </div>
  );
}

const chipBase =
  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-label-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page";
const chipActive = "bg-lime text-on-lime";
const chipIdle = "border border-border-subtle bg-card text-navy hover:bg-lime-soft";

export function ExploreClient({
  vehicles,
  initial,
}: {
  vehicles: Vehicle[];
  initial: ExploreInitial;
}) {
  const [query, setQuery] = useState(initial.q);
  const [type, setType] = useState<TypeFilter>(initial.type);
  const [category, setCategory] = useState<VehicleCategory | "">(initial.category);
  const [zone, setZone] = useState(initial.zone);
  const [city, setCity] = useState(initial.city);
  const [transmission, setTransmission] = useState<"all" | Transmission>("all");
  const [maxPrice, setMaxPrice] = useState("all");
  const [sort, setSort] = useState<SortKey>("recommended");
  const [panelOpen, setPanelOpen] = useState(false);
  const [view, setView] = useState<ExploreView>(initial.view);

  const zoneInfo = zone ? getZone(zone) : undefined;
  const hasDateRange =
    isValidISODate(initial.start) &&
    isValidISODate(initial.end) &&
    inclusiveDays(initial.start, initial.end) >= 1;
  const dateSuffix = hasDateRange ? ` · ${formatRange(initial.start, initial.end)}` : "";

  const { scoped, filtered, counts } = useMemo(() => {
    const priceCap = maxPrice === "all" ? null : Number(maxPrice);

    // Everything except the free-text query and type chips, so the map view can
    // apply those itself while sharing the same state as the list.
    const scoped = vehicles.filter((vehicle) => {
      if (category && vehicle.category !== category) return false;
      if (zone && vehicle.zoneId !== zone) return false;
      if (city !== "all" && vehicle.city !== city) return false;
      if (transmission !== "all" && vehicle.transmission !== transmission) return false;
      if (priceCap !== null && vehicle.pricePerDay > priceCap) return false;
      return true;
    });

    const matching = scoped.filter((vehicle) => matchesQuery(vehicle, query));
    const byType = (wanted: TypeFilter) =>
      matching.filter((vehicle) => wanted === "all" || vehicle.type === wanted);

    return {
      scoped,
      counts: {
        all: matching.length,
        car: byType("car").length,
        bike: byType("bike").length,
      },
      filtered: sortVehicles(byType(type), sort),
    };
  }, [vehicles, query, type, category, zone, city, transmission, maxPrice, sort]);

  const panelFilterCount = [
    city !== "all",
    transmission !== "all",
    maxPrice !== "all",
    sort !== "recommended",
  ].filter(Boolean).length;

  const activeFilterLabels: string[] = [];
  if (category) activeFilterLabels.push(category);
  if (zoneInfo) activeFilterLabels.push(zoneInfo.name);
  if (transmission !== "all") activeFilterLabels.push(transmission);
  if (maxPrice !== "all") activeFilterLabels.push(MAX_PRICE_OPTIONS.find((o) => o.value === maxPrice)?.label ?? "");

  function resetFilters() {
    setQuery("");
    setType("all");
    setCategory("");
    setZone("");
    setCity("all");
    setTransmission("all");
    setMaxPrice("all");
    setSort("recommended");
  }

  const typeChips: { value: TypeFilter; label: string; count: number }[] = [
    { value: "all", label: "All", count: counts.all },
    { value: "car", label: "Cars", count: counts.car },
    { value: "bike", label: "Bikes", count: counts.bike },
  ];

  if (view === "map") {
    return (
      <div className="flex flex-col gap-3">
        <h1 className="sr-only">Explore vehicles on the map</h1>
        <ExploreMap
          vehicles={scoped}
          query={query}
          onQueryChange={setQuery}
          type={type}
          onTypeChange={setType}
          onShowList={() => setView("list")}
          onResetFilters={resetFilters}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-1 pt-1">
        <h1 className="font-display text-headline-lg font-bold text-navy">Explore vehicles</h1>
        <p className="text-body-sm text-navy-muted tabular-nums">
          {vehicles.length} verified rides available{dateSuffix}
        </p>
      </section>

      <div className="flex items-center gap-2">
        <div className="relative flex flex-1 items-center">
          <Search
            className="pointer-events-none absolute left-4 size-5 text-muted"
            aria-hidden="true"
          />
          <label htmlFor="explore-search" className="sr-only">
            Search by model, brand, or area
          </label>
          <input
            id="explore-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search Axio, R15, Banani..."
            autoComplete="off"
            className="w-full rounded-full border border-border-subtle bg-card py-3 pl-11 pr-11 text-body-md text-navy shadow-card placeholder:text-muted focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy focus:ring-offset-2 focus:ring-offset-page"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 inline-flex size-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-page hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setPanelOpen((open) => !open)}
          aria-expanded={panelOpen}
          aria-controls="explore-filters"
          className={cn(
            "relative inline-flex size-12 shrink-0 items-center justify-center rounded-full border shadow-card transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page lg:hidden",
            panelOpen
              ? "border-lime bg-lime text-on-lime"
              : "border-border-subtle bg-card text-navy hover:border-lime hover:bg-lime",
          )}
        >
          <ListFilter className="size-5" aria-hidden="true" />
          <span className="sr-only">{panelOpen ? "Hide filters" : "Show filters"}</span>
          {panelFilterCount > 0 ? (
            <span className="absolute -right-1 -top-1 inline-flex size-5 items-center justify-center rounded-full bg-navy text-[11px] font-semibold text-lime">
              {panelFilterCount}
            </span>
          ) : null}
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[264px_minmax(0,1fr)] lg:items-start lg:gap-6">
        <aside
          id="explore-filters"
          className={cn("lg:sticky lg:top-24", panelOpen ? "block" : "hidden lg:block")}
        >
          <div className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-title-md font-semibold text-navy">Filters</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-full px-2 py-1 text-label-sm font-medium text-navy underline underline-offset-4 transition-colors hover:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
              >
                Reset all
              </button>
            </div>

            <SelectField
              label="City"
              value={city}
              onChange={setCity}
              options={[
                { value: "all", label: "All cities" },
                ...PLATFORM.cities.map((name) => ({ value: name, label: name })),
              ]}
            />
            <SelectField
              label="Transmission"
              value={transmission}
              onChange={(value) => setTransmission(value as "all" | Transmission)}
              options={[
                { value: "all", label: "Any transmission" },
                { value: "Automatic", label: "Automatic" },
                { value: "Manual", label: "Manual" },
              ]}
            />
            <SelectField
              label="Max price per day"
              value={maxPrice}
              onChange={setMaxPrice}
              options={MAX_PRICE_OPTIONS}
            />
            <SelectField
              label="Sort by"
              value={sort}
              onChange={(value) => setSort(value as SortKey)}
              options={SORT_OPTIONS}
            />

            <div className="grid grid-cols-2 gap-2 pt-1 lg:hidden">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center justify-center rounded-full bg-page px-4 py-2.5 text-label-sm font-semibold text-navy transition-colors hover:bg-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                className="inline-flex items-center justify-center rounded-full bg-lime px-4 py-2.5 text-label-sm font-semibold text-on-lime transition-colors hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
              >
                Apply filters
              </button>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <div
            role="group"
            aria-label="Filter by vehicle type"
            className="flex flex-wrap items-center gap-2"
          >
            {typeChips.map((chip) => (
              <button
                key={chip.value}
                type="button"
                onClick={() => setType(chip.value)}
                aria-pressed={type === chip.value}
                className={cn(chipBase, type === chip.value ? chipActive : chipIdle)}
              >
                {chip.value === "car" ? (
                  <Car className="size-4" aria-hidden="true" />
                ) : null}
                {chip.value === "bike" ? (
                  <Bike className="size-4" aria-hidden="true" />
                ) : null}
                <span className="tabular-nums">
                  {chip.label} ({chip.count})
                </span>
              </button>
            ))}

            {category ? (
              <button
                type="button"
                onClick={() => setCategory("")}
                className={cn(chipBase, "bg-navy text-on-navy hover:bg-navy-muted")}
              >
                {category}
                <X className="size-3.5" aria-hidden="true" />
                <span className="sr-only">Clear category filter</span>
              </button>
            ) : null}

            {zoneInfo ? (
              <button
                type="button"
                onClick={() => setZone("")}
                className={cn(chipBase, "bg-navy text-on-navy hover:bg-navy-muted")}
              >
                {zoneInfo.name}
                <X className="size-3.5" aria-hidden="true" />
                <span className="sr-only">Clear area filter</span>
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p aria-live="polite" className="text-body-sm text-muted tabular-nums">
              Showing {filtered.length} of {vehicles.length} rides
              {activeFilterLabels.length > 0 ? ` · ${activeFilterLabels.join(" · ")}` : ""}
            </p>
            <button
              type="button"
              onClick={() => setView("map")}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border-subtle bg-card px-3.5 py-2 text-label-sm font-medium text-navy shadow-card transition-colors duration-150 hover:bg-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
            >
              <MapIcon className="size-4" aria-hidden="true" />
              Map view
            </button>
          </div>

          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((vehicle, index) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  priority={index < 2}
                  sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw"
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-card bg-card p-8 text-center shadow-card">
              <span className="flex size-12 items-center justify-center rounded-full bg-page text-navy">
                <SearchX className="size-6" aria-hidden="true" />
              </span>
              <h2 className="font-display text-title-lg font-semibold text-navy">
                No vehicles match your search
              </h2>
              <p className="max-w-sm text-pretty text-body-md text-muted">
                Try another neighbourhood, widen your price range, or reset filters to view all
                available rides.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-1 inline-flex items-center justify-center rounded-full bg-lime px-5 py-2.5 text-label-lg font-semibold text-on-lime transition-colors hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
