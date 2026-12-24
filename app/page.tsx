import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Handshake,
  ShieldCheck,
} from "lucide-react";
import { CategoryCards } from "@/components/category-cards";
import { SearchBar } from "@/components/search-bar";
import { SiteLayout } from "@/components/site-layout";
import { VehicleCard } from "@/components/vehicle-card";
import { ZONES } from "@/lib/data";
import { getAllVehicles } from "@/lib/db-queries";
import { pluralize } from "@/lib/format";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    icon: CalendarCheck,
    title: "Request verified dates",
    body: "Pick your dates on any available bike or car. Approved days are reserved so two trips can never collide.",
  },
  {
    icon: ShieldCheck,
    title: "Pay securely in BDT",
    body: "Once the owner approves, pay via SSLCommerz within 2 hours to unlock the exact pickup address and phone number.",
  },
  {
    icon: Handshake,
    title: "Dual-confirm handover",
    body: "Renter and owner both confirm pickup and return in-app for complete trip protection.",
  },
];

export default async function HomePage() {
  const allVehicles = await getAllVehicles();
  const featured = allVehicles.slice(0, 6);

  return (
    <SiteLayout active="home">
      <main>
        <section className="mx-auto w-full max-w-6xl px-5 lg:px-6">
          <div className="grid items-center gap-6 pt-3 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pt-10">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-3">
                <p className="inline-flex w-fit items-center gap-2 rounded-full bg-card px-3 py-1.5 text-label-sm font-medium text-navy shadow-card motion-safe:animate-fade-up">
                  <span className="flex size-4 items-center justify-center rounded-full bg-lime">
                    <span className="size-1.5 rounded-full bg-navy" aria-hidden="true" />
                  </span>
                  {"Bangladesh's rental marketplace · BDT"}
                </p>
                <h1 className="font-display text-display-lg-mobile font-bold text-balance text-on-page motion-safe:animate-fade-up md:text-display-lg [animation-delay:60ms]">
                  Rent bikes &amp; cars across Bangladesh
                </h1>
                <p className="max-w-xl text-pretty text-body-md text-navy-muted motion-safe:animate-fade-up md:text-[17px] md:leading-relaxed [animation-delay:120ms]">
                  Verified local owners, transparent daily BDT rates and booking protection with
                  SSLCommerz — from a scooter for the day to a sedan for the airport.
                </p>
              </div>

              <div className="motion-safe:animate-fade-up [animation-delay:180ms]">
                <SearchBar />
              </div>
            </div>

            <div className="relative h-60 overflow-hidden rounded-card shadow-card motion-safe:animate-fade-up sm:h-72 lg:h-[400px]">
              <Image
                src="/images/hero-dhaka.png"
                alt="White hybrid sedan parked on a tree-lined avenue in Dhaka in warm morning sunlight"
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-navy/90 px-3 py-1.5 text-label-sm font-medium text-on-navy backdrop-blur-sm">
                <span className="size-2 rounded-full bg-lime" aria-hidden="true" />
                1,200+ verified trips
              </span>
            </div>
          </div>
        </section>

        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 pt-8 lg:gap-14 lg:px-6 lg:pt-12">
          <CategoryCards />

          <section aria-labelledby="nearby-heading" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2
                  id="nearby-heading"
                  className="font-display text-headline-md font-bold text-on-page"
                >
                  Vehicles near you
                </h2>
                <p className="mt-1 text-body-sm text-muted">
                  Hand-picked rides in Dhaka, ready for your dates
                </p>
              </div>
              <Link
                href="/explore"
                className="inline-flex items-center gap-1.5 rounded-full bg-card px-4 py-2 text-label-sm font-semibold text-navy shadow-card transition-colors hover:bg-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
              >
                View all
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {featured.map((vehicle, index) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  priority={index < 2}
                  sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
                />
              ))}
            </div>
          </section>

          <section aria-labelledby="areas-heading" className="flex flex-col gap-4">
            <div>
              <h2
                id="areas-heading"
                className="font-display text-headline-md font-bold text-on-page"
              >
                Explore by areas
              </h2>
              <p className="mt-1 text-body-sm text-muted">
                Pick a neighbourhood and see what is parked nearby
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ZONES.map((zone) => (
                <Link
                  key={zone.id}
                  href={`/explore?zone=${zone.id}`}
                  className="group flex items-center gap-4 rounded-card bg-card p-3 text-on-card shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
                >
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-field bg-page sm:size-24">
                    <Image
                      src={zone.image}
                      alt={zone.imageAlt}
                      fill
                      sizes="96px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-title-md font-semibold text-navy">
                      {zone.name}
                    </h3>
                    <p className="mt-0.5 text-pretty text-body-sm text-muted">{zone.blurb}</p>
                    <p className="mt-1 text-label-sm font-medium text-success tabular-nums">
                      {pluralize(allVehicles.filter((v) => v.zoneId === zone.id).length, "vehicle")} available
                    </p>
                  </div>
                  <span className="hidden size-9 shrink-0 items-center justify-center rounded-full bg-page text-navy transition-colors group-hover:bg-lime sm:inline-flex">
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="how-heading"
            className="grid gap-4 lg:grid-cols-[1.4fr_1fr] lg:items-stretch"
          >
            <div className="flex flex-col gap-5 rounded-card bg-card p-6 shadow-card lg:p-8">
              <h2
                id="how-heading"
                className="font-display text-headline-md font-bold text-navy"
              >
                How Wheels4Rent works
              </h2>
              <ol className="flex flex-col gap-5">
                {STEPS.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <li key={step.title} className="flex items-start gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lime text-on-lime">
                        <Icon className="size-[18px]" strokeWidth={2.2} aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-display text-title-md font-semibold text-navy">
                          <span className="sr-only">{"Step " + (index + 1) + ": "}</span>
                          {step.title}
                        </h3>
                        <p className="mt-0.5 text-pretty text-body-sm text-muted">{step.body}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            <article className="flex flex-col justify-between gap-6 rounded-card bg-navy p-6 text-on-navy shadow-card lg:p-8">
              <header className="flex flex-col gap-3">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-navy-muted px-3 py-1 text-label-sm font-medium text-lime">
                  <BadgeCheck className="size-4" aria-hidden="true" />
                  Keep 85% of every trip
                </span>
                <h2 className="font-display text-headline-md font-bold text-balance text-on-navy">
                  Earn with your parked bike or car
                </h2>
                <p className="text-pretty text-body-sm text-navy-soft">
                  Set your own daily BDT rate, approve verified renters and keep 85% of every
                  completed booking. Payouts land every Friday.
                </p>
              </header>
              <Link
                href="/owner"
                className="inline-flex w-fit items-center justify-center gap-2 rounded-full bg-lime px-6 py-3 text-label-lg font-semibold text-on-lime transition-colors duration-150 hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
              >
                Become an owner
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </article>
          </section>
        </div>
      </main>
    </SiteLayout>
  );
}
