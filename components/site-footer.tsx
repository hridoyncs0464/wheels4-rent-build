import Link from "next/link";
import { Logo } from "@/components/logo";

const GROUPS = [
  {
    title: "Rent",
    links: [
      { href: "/explore", label: "Explore vehicles" },
      { href: "/explore?category=Scooter", label: "Scooters" },
      { href: "/explore?category=Motorbike", label: "Motorbikes" },
      { href: "/explore?category=Sedan", label: "Sedans" },
      { href: "/explore?category=SUV", label: "SUVs" },
    ],
  },
  {
    title: "Rent out",
    links: [
      { href: "/owner", label: "Owner overview" },
      { href: "/owner#vehicles", label: "List a vehicle" },
      { href: "/owner#earnings", label: "Earnings & payouts" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/dashboard", label: "Renter overview" },
      { href: "/bookings", label: "My bookings" },
      { href: "/profile", label: "Profile & workspaces" },
      { href: "/admin", label: "Admin overview" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-10 border-t border-border-subtle bg-page pb-6 pt-10 lg:mt-16">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-10 lg:px-6">
        <div className="flex flex-col gap-3">
          <Logo />
          <p className="max-w-xs text-body-sm text-muted text-pretty">
            Rent bikes, scooters and cars from verified local owners across Bangladesh — transparent
            daily BDT rates and secure payments.
          </p>
          <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-card px-3 py-1 text-label-sm font-medium text-navy shadow-card">
            <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
            Dhaka · Chattogram · Sylhet · Cox&apos;s Bazar
          </p>
        </div>

        {GROUPS.map((group) => (
          <nav key={group.title} aria-label={group.title} className="flex flex-col gap-2">
            <h2 className="text-label-sm font-semibold uppercase tracking-wide text-muted">
              {group.title}
            </h2>
            <ul className="flex flex-col gap-1.5">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded-sm text-label-lg text-navy underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mx-auto mt-8 flex w-full max-w-6xl flex-col gap-2 border-t border-border-subtle px-5 pt-5 text-body-sm text-muted sm:flex-row sm:items-center sm:justify-between lg:px-6">
        <p>© 2026 Wheels4Rent · Dhaka, Bangladesh</p>
        <p>Prices in BDT · Time zone Asia/Dhaka · Preview data</p>
      </div>
    </footer>
  );
}
