"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, CircleCheck, Undo2, X } from "lucide-react";
import { PLATFORM, getVehicle, type OwnerRequest } from "@/lib/data";
import { formatBDT, formatRange } from "@/lib/format";
import { cn } from "@/lib/utils";

type Decision = "approved" | "declined";

export function OwnerRequests({
  requests,
}: {
  requests: (OwnerRequest & { decision?: Decision | null })[];
}) {
  const [decisions, setDecisions] = useState<Record<string, Decision>>(() => {
    const initial: Record<string, Decision> = {};
    for (const req of requests) {
      if (req.decision) initial[req.id] = req.decision;
    }
    return initial;
  });
  const pendingCount = requests.filter((request) => !decisions[request.id]).length;

  function decide(id: string, decision: Decision) {
    setDecisions((previous) => ({ ...previous, [id]: decision }));
    void fetch("/api/owner", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, decision }),
    }).catch(() => {});
  }

  function undo(id: string) {
    setDecisions((previous) => {
      const next = { ...previous };
      delete next[id];
      return next;
    });
    void fetch("/api/owner", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, decision: null }),
    }).catch(() => {});
  }

  return (
    <section
      id="requests"
      aria-labelledby="requests-heading"
      className="flex scroll-mt-24 flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="requests-heading" className="font-display text-title-lg font-semibold text-navy">
          Incoming requests
        </h2>
        <span className="rounded-full bg-card px-3 py-1 text-label-sm font-medium tabular-nums text-navy shadow-card">
          {pendingCount} awaiting approval
        </span>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {requests.map((request) => {
          const vehicle = getVehicle(request.vehicleId);
          if (!vehicle) return null;

          const decision = decisions[request.id];
          const net = Math.round(request.total * (1 - PLATFORM.commissionRate));

          return (
            <article
              key={request.id}
              className={cn(
                "flex h-full flex-col gap-3 rounded-card bg-card p-4 text-on-card shadow-card",
                decision === "declined" && "opacity-75",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                {decision === "approved" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-success-container px-3 py-1 text-label-sm font-medium text-on-success-container">
                    <CircleCheck className="size-4" aria-hidden="true" />
                    Approved · awaiting payment
                  </span>
                ) : decision === "declined" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-error-container px-3 py-1 text-label-sm font-medium text-on-error-container">
                    <X className="size-4" aria-hidden="true" />
                    Declined
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-soft px-3 py-1 text-label-sm font-medium text-navy">
                    Pending approval
                  </span>
                )}
                <span className="shrink-0 text-label-sm font-medium tabular-nums text-muted">
                  Net: {formatBDT(net)}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-field bg-page">
                  <Image
                    src={vehicle.image}
                    alt={vehicle.imageAlt}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-title-md font-semibold text-navy">
                    {vehicle.title}
                  </h3>
                  <p className="text-pretty text-body-sm tabular-nums text-muted">
                    Renter: {request.renter} · {formatRange(request.start, request.end)} (
                    {request.days} {request.days === 1 ? "day" : "days"})
                  </p>
                  <p className="mt-0.5 text-body-sm tabular-nums text-muted">
                    Total {formatBDT(request.total)} · You keep {formatBDT(net)}
                  </p>
                </div>
              </div>

              {decision === "approved" ? (
                <p className="mt-auto border-t border-border-subtle pt-3 text-body-sm text-muted">
                  {request.renter} has 2 hours to pay. Those dates are now held for this booking.
                </p>
              ) : decision === "declined" ? (
                <div className="mt-auto border-t border-border-subtle pt-3">
                  <button
                    type="button"
                    onClick={() => undo(request.id)}
                    className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-label-sm font-semibold text-navy underline underline-offset-4 transition-colors hover:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
                  >
                    <Undo2 className="size-4" aria-hidden="true" />
                    Undo decline
                  </button>
                </div>
              ) : (
                <footer className="mt-auto flex items-center gap-2 border-t border-border-subtle pt-3">
                  <button
                    type="button"
                    onClick={() => decide(request.id, "approved")}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-lime px-4 py-2 text-label-sm font-semibold text-on-lime transition-colors hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <Check className="size-4" aria-hidden="true" />
                    Approve dates
                  </button>
                  <button
                    type="button"
                    onClick={() => decide(request.id, "declined")}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-page px-4 py-2 text-label-sm font-semibold text-navy transition-colors hover:bg-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <X className="size-4" aria-hidden="true" />
                    Decline
                  </button>
                </footer>
              )}
            </article>
          );
        })}
      </div>

      {pendingCount === 0 ? (
        <p
          role="status"
          className="rounded-card bg-card px-4 py-3 text-body-sm text-muted shadow-card"
        >
          All caught up — no requests are waiting for your approval.
        </p>
      ) : null}
    </section>
  );
}
