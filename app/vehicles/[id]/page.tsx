import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Bluetooth,
  CalendarCheck,
  FileText,
  Fuel,
  Gauge,
  HardHat,
  Lock,
  MapPin,
  Settings2,
  ShieldCheck,
  Smartphone,
  Snowflake,
  Star,
  Users,
  type LucideIcon,
} from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { VehicleBooking } from "@/components/vehicle-booking";
import {
  BOOKING_WINDOW_DAYS,
  FEATURE_LABELS,
  TODAY,
  VEHICLES,
  getVehicle,
  type FeatureKey,
} from "@/lib/data";
import { formatBDT } from "@/lib/format";

const FEATURE_ICONS: Record<FeatureKey, LucideIcon> = {
  ac: Snowflake,
  helmet: HardHat,
  fuel: Fuel,
  documents: FileText,
  insurance: ShieldCheck,
  bluetooth: Bluetooth,
  phoneMount: Smartphone,
};

export function generateStaticParams() {
  return VEHICLES.map((vehicle) => ({ id: vehicle.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const vehicle = getVehicle(id);
  if (!vehicle) return { title: "Vehicle not found" };

  return {
    title: vehicle.title,
    description: `${vehicle.title} in ${vehicle.area}, ${vehicle.city} — ${formatBDT(vehicle.pricePerDay)} per day from a verified host. Book with inclusive-day pricing and secure SSLCommerz payment.`,
    openGraph: {
      title: `${vehicle.title} · Wheels4Rent`,
      description: `${vehicle.category} in ${vehicle.area}, ${vehicle.city} · ${formatBDT(vehicle.pricePerDay)} / day`,
      images: [{ url: vehicle.image, alt: vehicle.imageAlt }],
    },
  };
}

export default async function VehiclePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const vehicle = getVehicle(id);
  if (!vehicle) notFound();

  const facts = [
    { icon: Settings2, label: "Transmission", value: vehicle.transmission },
    { icon: Fuel, label: "Fuel", value: vehicle.fuelType },
    { icon: Users, label: "Seats", value: `${vehicle.seats} seats` },
    { icon: Gauge, label: "Model year", value: String(vehicle.year) },
  ];

  const ownerInitials = vehicle.owner.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <SiteHeader active="explore" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-36 pt-1 lg:px-6 lg:pb-16 lg:pt-4">
        <Link
          href="/explore"
          className="mb-3 inline-flex items-center gap-2 rounded-full bg-card py-2 pl-3 pr-4 text-label-sm font-semibold text-navy shadow-card transition-colors duration-150 hover:bg-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All vehicles
        </Link>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-6 xl:grid-cols-[minmax(0,1fr)_384px]">
          <div className="flex min-w-0 flex-col gap-4">
            <div className="relative h-64 overflow-hidden rounded-card bg-page shadow-card sm:h-80 lg:h-[400px]">
              <Image
                src={vehicle.image}
                alt={vehicle.imageAlt}
                fill
                priority
                sizes="(min-width: 1024px) 66vw, 100vw"
                className="object-cover"
              />
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-navy/90 px-3 py-1.5 text-label-sm font-medium text-on-navy backdrop-blur-sm">
                <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
                {vehicle.category} · {vehicle.year}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h1 className="font-display text-headline-lg font-bold text-balance text-navy">
                  {vehicle.title}
                </h1>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-lime px-3 py-1.5 text-label-sm font-semibold tabular-nums text-on-lime">
                  <Star className="size-4 fill-on-lime" aria-hidden="true" />
                  <span className="sr-only">Rated </span>
                  {vehicle.rating.toFixed(1)}
                  <span className="font-normal opacity-80">
                    ({vehicle.reviewCount} reviews)
                  </span>
                </span>
              </div>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm text-muted">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-4" aria-hidden="true" />
                  {vehicle.area}, {vehicle.city}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-success">
                  <BadgeCheck className="size-4" aria-hidden="true" />
                  Verified host
                </span>
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {facts.map((fact) => {
                const Icon = fact.icon;
                return (
                  <div
                    key={fact.label}
                    className="flex flex-col gap-1 rounded-field bg-card p-3 shadow-card"
                  >
                    <dt className="flex items-center gap-1.5 text-label-sm text-muted">
                      <Icon className="size-4" aria-hidden="true" />
                      {fact.label}
                    </dt>
                    <dd className="font-display text-title-md font-semibold text-navy">
                      {fact.value}
                    </dd>
                  </div>
                );
              })}
            </dl>

            <section className="flex flex-col gap-2 rounded-card bg-card p-5 shadow-card">
              <h2 className="font-display text-title-lg font-semibold text-navy">
                About this ride
              </h2>
              <p className="text-pretty text-body-md text-navy-muted">{vehicle.description}</p>
            </section>

            <section
              aria-labelledby="facilities-heading"
              className="flex flex-col gap-3 rounded-card bg-card p-5 shadow-card"
            >
              <h2
                id="facilities-heading"
                className="font-display text-title-lg font-semibold text-navy"
              >
                Facilities
              </h2>
              <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                {vehicle.features.map((feature) => {
                  const Icon = FEATURE_ICONS[feature];
                  return (
                    <li
                      key={feature}
                      className="flex items-center gap-2 rounded-field bg-page p-2.5"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lime text-on-lime">
                        <Icon className="size-[18px]" aria-hidden="true" />
                      </span>
                      <span className="text-body-sm font-medium text-navy">
                        {FEATURE_LABELS[feature]}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="flex flex-col gap-3 rounded-card bg-navy p-5 text-on-navy shadow-card sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-lime font-display text-title-md font-bold text-on-lime"
                  aria-hidden="true"
                >
                  {ownerInitials}
                </span>
                <div>
                  <h2 className="font-display text-title-md font-semibold text-on-navy">
                    {vehicle.owner.name}
                  </h2>
                  <p className="text-body-sm text-navy-soft">
                    Verified host since {vehicle.owner.since} · usually replies within 30 min
                  </p>
                </div>
              </div>
              <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-navy-muted px-3 py-1.5 text-label-sm text-lime">
                <Lock className="size-4" aria-hidden="true" />
                Phone unlocks after payment
              </p>
            </section>

            <div className="grid gap-2 sm:grid-cols-2">
              <section className="flex items-start gap-3 rounded-card bg-card p-4 shadow-card">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-page text-navy">
                  <CalendarCheck className="size-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-title-md font-semibold text-navy">
                    Flexible cancellation
                  </h2>
                  <p className="mt-0.5 text-pretty text-body-sm text-muted">
                    Cancel free of charge any time before payment. Paid cancellations are reviewed
                    by our team.
                  </p>
                </div>
              </section>
              <section className="flex items-start gap-3 rounded-card bg-card p-4 shadow-card">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-page text-navy">
                  <Lock className="size-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-title-md font-semibold text-navy">
                    Pickup address stays private
                  </h2>
                  <p className="mt-0.5 text-pretty text-body-sm text-muted">
                    The exact street address and owner phone unlock right after SSLCommerz payment
                    succeeds.
                  </p>
                </div>
              </section>
            </div>
          </div>

          <VehicleBooking vehicle={vehicle} today={TODAY} windowDays={BOOKING_WINDOW_DAYS} />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
