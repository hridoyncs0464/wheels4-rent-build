import Link from "next/link";
import { Bike, Bus, Car, Scooter, type LucideIcon } from "lucide-react";
import { CATEGORIES, type VehicleCategory } from "@/lib/data";
import { cn } from "@/lib/utils";

const ICONS: Record<VehicleCategory, LucideIcon> = {
  Scooter: Scooter,
  Motorbike: Bike,
  Sedan: Car,
  SUV: Bus,
};

/** Quick-pick category grid adapted from the Veloce home design. */
export function CategoryCards({
  active,
  headingId = "categories-heading",
}: {
  active?: VehicleCategory;
  headingId?: string;
}) {
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id={headingId} className="font-display text-headline-md font-bold text-on-page">
          Categories
        </h2>
        <Link
          href="/explore"
          className="rounded-sm text-label-sm font-medium text-navy underline underline-offset-4 hover:text-navy-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
        >
          View all
        </Link>
      </div>

      <div className="grid grid-cols-4 gap-2.5 md:gap-4">
        {CATEGORIES.map((category) => {
          const Icon = ICONS[category.name];
          const isActive = active === category.name;
          return (
            <Link
              key={category.name}
              href={`/explore?category=${encodeURIComponent(category.name)}`}
              aria-current={isActive ? "true" : undefined}
              className={cn(
                "group flex flex-col items-center gap-2 rounded-card p-3 text-center shadow-card transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page md:gap-2.5 md:p-4",
                isActive
                  ? "bg-lime text-on-lime"
                  : "bg-card text-on-card hover:-translate-y-0.5 hover:bg-lime-soft",
              )}
            >
              <span
                className={cn(
                  "inline-flex size-10 items-center justify-center rounded-full transition-colors",
                  isActive ? "bg-card text-navy" : "bg-page text-navy group-hover:bg-card",
                )}
              >
                <Icon className="size-[22px]" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="text-label-sm font-semibold sm:text-label-lg">
                {category.name}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
