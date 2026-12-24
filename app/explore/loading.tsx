import { SiteLayout } from "@/components/site-layout";

function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-3 rounded-card bg-card p-3 shadow-card"
    >
      <div className="h-44 w-full rounded-field bg-page motion-safe:animate-pulse sm:h-48" />
      <div className="flex flex-col gap-2 px-1 pb-1">
        <div className="h-4 w-3/4 rounded-full bg-page motion-safe:animate-pulse" />
        <div className="h-3 w-1/2 rounded-full bg-page motion-safe:animate-pulse" />
        <div className="mt-2 h-5 w-1/3 rounded-full bg-page motion-safe:animate-pulse" />
      </div>
    </div>
  );
}

export default function ExploreLoading() {
  return (
    <SiteLayout active="explore">
      <main className="mx-auto w-full max-w-6xl px-5 pt-1 lg:px-6 lg:pt-4">
        <p className="sr-only" role="status">
          Loading vehicles…
        </p>
        <div aria-hidden="true" className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 pt-1">
            <div className="h-8 w-56 rounded-full bg-card motion-safe:animate-pulse" />
            <div className="h-4 w-64 rounded-full bg-card motion-safe:animate-pulse" />
          </div>
          <div className="h-12 w-full rounded-full bg-card motion-safe:animate-pulse" />
          <div className="grid gap-4 lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-6">
            <div className="hidden h-80 rounded-card bg-card shadow-card motion-safe:animate-pulse lg:block" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          </div>
        </div>
      </main>
    </SiteLayout>
  );
}
