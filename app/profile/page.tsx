import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  ChevronRight,
  IdCard,
  KeyRound,
  LayoutDashboard,
  Shield,
  type LucideIcon,
} from "lucide-react";
import { SiteLayout } from "@/components/site-layout";
import { RENTER } from "@/lib/data";

export const metadata: Metadata = {
  title: "Account & workspaces",
  description:
    "Your Wheels4Rent profile, driving licence status and quick access to the renter, owner and admin workspaces.",
};

const WORKSPACES: {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  iconClass: string;
}[] = [
  {
    href: "/dashboard",
    title: "Renter overview",
    description: "Active trips, payment reminders, licence status and recent payments.",
    icon: LayoutDashboard,
    iconClass: "bg-lime text-on-lime",
  },
  {
    href: "/owner",
    title: "Owner host overview",
    description: "Monthly earnings, incoming booking requests and your approved fleet.",
    icon: KeyRound,
    iconClass: "bg-navy text-on-navy",
  },
  {
    href: "/admin",
    title: "Admin console",
    description: "Platform revenue, moderation queues, payouts and commission settings.",
    icon: Shield,
    iconClass: "bg-card text-navy ring-1 ring-border-subtle",
  },
];

export default function ProfilePage() {
  return (
    <SiteLayout active="profile">
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-5 pt-1 lg:px-6 lg:pt-4">
        <section className="flex flex-col gap-1 pt-1">
          <h1 className="font-display text-headline-lg font-bold text-navy">Account</h1>
          <p className="text-body-sm text-navy-muted">
            Preview profile for the December 2026 demo dataset
          </p>
        </section>

        <section
          aria-labelledby="profile-heading"
          className="flex flex-col gap-4 rounded-card bg-card p-5 shadow-card"
        >
          <div className="flex items-center gap-4">
            <span
              aria-hidden="true"
              className="flex size-16 shrink-0 items-center justify-center rounded-full bg-navy font-display text-headline-md font-bold text-on-navy"
            >
              {RENTER.initials}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="profile-heading"
                  className="font-display text-title-lg font-semibold text-navy"
                >
                  {RENTER.name}
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-lime px-2.5 py-1 text-label-sm font-medium text-on-lime">
                  <span className="size-1.5 rounded-full bg-navy" aria-hidden="true" />
                  Renter
                </span>
              </div>
              <p className="text-body-sm text-muted">Member since 2024 · Dhaka, Bangladesh</p>
            </div>
          </div>

          <dl className="grid gap-2 border-t border-border-subtle pt-4 sm:grid-cols-3">
            <div className="rounded-field bg-page p-3">
              <dt className="text-label-sm font-medium text-muted">Email</dt>
              <dd className="mt-0.5 break-words text-body-md font-medium text-navy">
                {RENTER.email}
              </dd>
            </div>
            <div className="rounded-field bg-page p-3">
              <dt className="text-label-sm font-medium text-muted">Phone</dt>
              <dd className="mt-0.5 text-body-md font-medium tabular-nums text-navy">
                {RENTER.phone}
              </dd>
            </div>
            <div className="rounded-field bg-page p-3">
              <dt className="text-label-sm font-medium text-muted">City</dt>
              <dd className="mt-0.5 text-body-md font-medium text-navy">{RENTER.city}</dd>
            </div>
          </dl>
        </section>

        <section
          aria-labelledby="licence-heading"
          className="flex flex-col gap-3 rounded-card bg-card p-5 shadow-card sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-lime text-on-lime">
              <IdCard className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="licence-heading"
                className="font-display text-title-md font-semibold text-navy"
              >
                Driving licence
              </h2>
              <p className="mt-0.5 text-body-sm tabular-nums text-muted">
                {RENTER.licence.number} · expires {RENTER.licence.expires} · uploaded{" "}
                {RENTER.licence.uploaded}
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-success-container px-3 py-1 text-label-sm font-medium text-on-success-container">
            <BadgeCheck className="size-4" aria-hidden="true" />
            {RENTER.licence.status} — can request rides
          </span>
        </section>

        <section aria-labelledby="workspaces-heading" className="flex flex-col gap-3">
          <div>
            <h2
              id="workspaces-heading"
              className="font-display text-headline-md font-bold text-navy"
            >
              Workspaces
            </h2>
            <p className="mt-1 text-body-sm text-muted">
              This preview includes seeded demo data for each role — no password needed.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {WORKSPACES.map((workspace) => {
              const Icon = workspace.icon;
              return (
                <Link
                  key={workspace.href}
                  href={workspace.href}
                  className="group flex flex-col gap-3 rounded-card bg-card p-4 text-on-card shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
                >
                  <span
                    className={`flex size-11 items-center justify-center rounded-full ${workspace.iconClass}`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="flex-1">
                    <h3 className="font-display text-title-md font-semibold text-navy">
                      {workspace.title}
                    </h3>
                    <p className="mt-1 text-pretty text-body-sm text-muted">
                      {workspace.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-label-sm font-semibold text-navy transition-colors group-hover:text-success">
                    Open workspace
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}
