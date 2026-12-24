import type { Metadata } from "next";
import { ExploreClient, type ExploreInitial, type ExploreView } from "@/components/explore-client";
import { SiteLayout } from "@/components/site-layout";
import { CATEGORIES, PLATFORM, ZONES } from "@/lib/data";
import { getAllVehicles } from "@/lib/db-queries";
import { isValidISODate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore vehicles",
  description:
    "Search bikes, scooters, sedans and SUVs across Bangladesh. Filter by city, transmission, price and area, then book verified rides with daily BDT rates.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ExplorePage({ searchParams }: { searchParams: SearchParams }) {
  const [params, vehicles] = await Promise.all([searchParams, getAllVehicles()]);

  const q = (first(params.q) ?? "").slice(0, 80);
  const categoryParam = first(params.category);
  const category = CATEGORIES.find((item) => item.name === categoryParam)?.name ?? "";
  const typeParam = first(params.type);
  const type = typeParam === "car" || typeParam === "bike" ? typeParam : "all";
  const cityParam = first(params.city);
  const city = PLATFORM.cities.find((name) => name === cityParam) ?? "all";
  const zone = ZONES.find((item) => item.id === first(params.zone))?.id ?? "";
  const rawStart = first(params.start);
  const rawEnd = first(params.end);
  const start = isValidISODate(rawStart) ? rawStart : "";
  const end = isValidISODate(rawEnd) ? rawEnd : "";

  const view: ExploreView = first(params.view) === "map" ? "map" : "list";

  const initial: ExploreInitial = { q, category, type, city, zone, start, end, view };

  return (
    <SiteLayout active="explore">
      <main className="mx-auto w-full max-w-6xl px-5 pt-1 lg:px-6 lg:pt-4">
        <ExploreClient key={JSON.stringify(initial)} vehicles={vehicles} initial={initial} />
      </main>
    </SiteLayout>
  );
}
