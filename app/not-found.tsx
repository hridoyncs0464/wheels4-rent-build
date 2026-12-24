import Link from "next/link";
import { ArrowRight, Compass, House } from "lucide-react";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col bg-navy px-5 py-5 text-on-navy lg:px-8 lg:py-6">
      <Logo tone="light" />

      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-5 py-12 text-center">
        <p
          aria-hidden="true"
          className="font-display text-[5.5rem] font-bold leading-none tracking-tight text-lime sm:text-[7rem]"
        >
          404
        </p>
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-headline-lg font-bold text-balance text-on-navy">
            This road does not exist
          </h1>
          <p className="text-pretty text-body-md text-navy-soft">
            The page you were looking for has moved or never parked here. Let&apos;s get you back
            to a verified ride.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 pt-2 sm:w-auto sm:flex-row">
          <Link
            href="/explore"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-lime px-6 py-3 text-label-lg font-semibold text-on-lime transition-colors hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
          >
            <Compass className="size-[18px]" aria-hidden="true" />
            Explore vehicles
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-navy-muted px-6 py-3 text-label-lg font-semibold text-on-navy transition-colors hover:bg-navy-soft hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
          >
            <House className="size-[18px]" aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
