"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  Bike,
  Bus,
  Car,
  Plus,
  Scooter,
  type LucideIcon,
} from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import {
  CATEGORIES,
  PLATFORM,
  type Transmission,
  type Vehicle,
  type VehicleCategory,
} from "@/lib/data";
import { formatBDT } from "@/lib/format";

const CATEGORY_ICONS: Record<VehicleCategory, LucideIcon> = {
  Scooter: Scooter,
  Motorbike: Bike,
  Sedan: Car,
  SUV: Bus,
};

interface DraftVehicle {
  id: string;
  title: string;
  category: VehicleCategory;
  city: string;
  area: string;
  pricePerDay: number;
  transmission: Transmission;
  fuelType: string;
}

const FIELD_CLASS =
  "w-full rounded-field border border-border-subtle bg-page px-3.5 py-2.5 text-body-md text-navy placeholder:text-muted focus:border-navy focus:bg-card focus:outline-none focus:ring-2 focus:ring-navy focus:ring-offset-2 focus:ring-offset-card";
const LABEL_CLASS = "text-label-sm font-medium text-navy";

export function OwnerFleet({
  vehicles,
  ownerName,
}: {
  vehicles: Vehicle[];
  ownerName: string;
}) {
  const [drafts, setDrafts] = useState<DraftVehicle[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [formError, setFormError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const title = String(data.get("title") ?? "").trim();
    const area = String(data.get("area") ?? "").trim();
    const city = String(data.get("city") ?? "Dhaka");
    const category = String(data.get("category") ?? "Sedan") as VehicleCategory;
    const transmission = String(data.get("transmission") ?? "Automatic") as Transmission;
    const fuelType = String(data.get("fuelType") ?? "Octane");
    const pricePerDay = Number(data.get("pricePerDay"));

    if (!title || !area || !Number.isFinite(pricePerDay) || pricePerDay < 100) {
      setFormError("Add a title, an area and a daily price of at least ৳100.");
      return;
    }

    setDrafts((previous) => [
      {
        id: `draft-${Date.now()}`,
        title,
        category,
        city,
        area,
        pricePerDay,
        transmission,
        fuelType,
      },
      ...previous,
    ]);
    setFormError("");
    setNotice(`${title} was submitted for admin approval.`);
    form.reset();
    setDialogOpen(false);
  }

  return (
    <section
      id="vehicles"
      aria-labelledby="fleet-heading"
      className="flex scroll-mt-24 flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="fleet-heading" className="font-display text-title-lg font-semibold text-navy">
            My vehicles
          </h2>
          <p className="text-body-sm tabular-nums text-muted">
            {vehicles.length + drafts.length} listings · {drafts.length} pending approval
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError("");
            setDialogOpen(true);
          }}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-label-sm font-semibold text-on-lime transition-colors duration-150 hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
        >
          <Plus className="size-4" aria-hidden="true" />
          Add vehicle
        </button>
      </div>

      {notice ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-card bg-success-container px-4 py-3 text-body-sm font-medium text-on-success-container"
        >
          <BadgeCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      ) : null}

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {drafts.map((draft) => {
          const Icon = CATEGORY_ICONS[draft.category];
          return (
            <li
              key={draft.id}
              className="flex flex-col gap-3 rounded-card bg-card p-3 text-on-card shadow-card"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-16 w-20 shrink-0 items-center justify-center rounded-field bg-page text-navy">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-title-md font-semibold text-navy">
                    {draft.title}
                  </h3>
                  <p className="text-body-sm text-muted">
                    {draft.category} · {draft.area}, {draft.city}
                  </p>
                  <p className="text-body-sm tabular-nums text-navy">
                    {formatBDT(draft.pricePerDay)} / day · {draft.transmission} · {draft.fuelType}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-2">
                <span className="rounded-full bg-navy-soft px-2.5 py-1 text-label-sm font-medium text-navy">
                  Pending admin approval
                </span>
                <span className="text-label-sm text-muted">Submitted just now</span>
              </div>
            </li>
          );
        })}

        {vehicles.map((vehicle) => (
          <li
            key={vehicle.id}
            className="flex flex-col gap-3 rounded-card bg-card p-3 text-on-card shadow-card"
          >
            <div className="flex items-center gap-3">
              <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-field bg-page">
                <Image
                  src={vehicle.image}
                  alt={vehicle.imageAlt}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-title-md font-semibold text-navy">
                  {vehicle.title}
                </h3>
                <p className="text-body-sm text-muted">
                  {vehicle.category} · {vehicle.area}, {vehicle.city}
                </p>
                <p className="text-body-sm tabular-nums text-navy">
                  {formatBDT(vehicle.pricePerDay)} / day · {vehicle.transmission}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-success-container px-2.5 py-1 text-label-sm font-medium text-on-success-container">
                <BadgeCheck className="size-3.5" aria-hidden="true" />
                Active · Approved
              </span>
              <Link
                href={`/vehicles/${vehicle.id}`}
                className="rounded-sm text-label-sm font-semibold text-navy underline underline-offset-4 hover:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
              >
                View listing
              </Link>
            </div>
          </li>
        ))}
      </ul>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Add a vehicle"
        description={`Listings for ${ownerName} are reviewed by an admin before they appear publicly.`}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="add-title" className={LABEL_CLASS}>
              Vehicle title
            </label>
            <input
              id="add-title"
              name="title"
              type="text"
              required
              maxLength={60}
              placeholder="e.g. Toyota Corolla Axio 2018"
              className={FIELD_CLASS}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="add-category" className={LABEL_CLASS}>
                Category
              </label>
              <select id="add-category" name="category" className={FIELD_CLASS} defaultValue="Sedan">
                {CATEGORIES.map((category) => (
                  <option key={category.name} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="add-transmission" className={LABEL_CLASS}>
                Transmission
              </label>
              <select
                id="add-transmission"
                name="transmission"
                className={FIELD_CLASS}
                defaultValue="Automatic"
              >
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="add-city" className={LABEL_CLASS}>
                City
              </label>
              <select id="add-city" name="city" className={FIELD_CLASS} defaultValue="Dhaka">
                {PLATFORM.cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="add-area" className={LABEL_CLASS}>
                Area
              </label>
              <input
                id="add-area"
                name="area"
                type="text"
                required
                maxLength={40}
                placeholder="e.g. Banani"
                className={FIELD_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="add-price" className={LABEL_CLASS}>
                Price per day (BDT)
              </label>
              <input
                id="add-price"
                name="pricePerDay"
                type="number"
                inputMode="numeric"
                required
                min={100}
                max={50000}
                step={50}
                placeholder="3500"
                className={FIELD_CLASS}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="add-fuel" className={LABEL_CLASS}>
                Fuel
              </label>
              <select id="add-fuel" name="fuelType" className={FIELD_CLASS} defaultValue="Octane">
                <option value="Octane">Octane</option>
                <option value="Petrol">Petrol</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Electric">Electric</option>
                <option value="CNG">CNG</option>
              </select>
            </div>
          </div>

          {formError ? (
            <p role="alert" className="text-body-sm font-medium text-error-text">
              {formError}
            </p>
          ) : null}

          <div className="flex flex-col gap-2 pt-1 sm:flex-row">
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              className="inline-flex flex-1 items-center justify-center rounded-full bg-page px-4 py-2.5 text-label-sm font-semibold text-navy transition-colors hover:bg-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center rounded-full bg-lime px-4 py-2.5 text-label-sm font-semibold text-on-lime transition-colors hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
            >
              Submit for approval
            </button>
          </div>
        </form>
      </Dialog>
    </section>
  );
}
