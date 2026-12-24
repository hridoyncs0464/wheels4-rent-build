"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import {
  OWNER_APPLICATIONS,
  REFUND_REQUESTS,
  VEHICLE_APPROVALS,
} from "@/lib/data";
import { formatBDT, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

import type {
  OwnerApplicationItem,
  RefundRequestItem,
  VehicleApprovalItem,
} from "@/lib/db-queries";

type QueueKey = "owners" | "vehicles" | "refunds";
type Decision = "approved" | "rejected";

const TOGGLE_BASE =
  "shrink-0 rounded-full px-4 py-2 text-label-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card";

const APPROVE_BUTTON =
  "inline-flex items-center justify-center gap-1 rounded-full bg-lime px-3.5 py-1.5 text-label-sm font-semibold text-on-lime transition-colors hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page";

const REJECT_BUTTON =
  "inline-flex items-center justify-center gap-1 rounded-full border border-border-subtle bg-card px-3.5 py-1.5 text-label-sm font-semibold text-error-text transition-colors hover:bg-error-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page";

function DecisionBadge({ decision }: { decision: Decision }) {
  return decision === "approved" ? (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-container px-2.5 py-1 text-label-sm font-medium text-on-success-container">
      <Check className="size-3.5" aria-hidden="true" />
      Approved
    </span>
  ) : (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-error-container px-2.5 py-1 text-label-sm font-medium text-on-error-container">
      <X className="size-3.5" aria-hidden="true" />
      Rejected
    </span>
  );
}

export function AdminApprovals({
  ownerApplications = OWNER_APPLICATIONS,
  vehicleApprovals = VEHICLE_APPROVALS,
  refundRequests = REFUND_REQUESTS,
}: {
  ownerApplications?: OwnerApplicationItem[];
  vehicleApprovals?: VehicleApprovalItem[];
  refundRequests?: RefundRequestItem[];
}) {
  const [open, setOpen] = useState<QueueKey | null>("owners");
  const [ownerDecisions, setOwnerDecisions] = useState<Record<string, Decision>>(() => {
    const initial: Record<string, Decision> = {};
    for (const item of ownerApplications) {
      if (item.decision) initial[item.id] = item.decision;
    }
    return initial;
  });
  const [vehicleDecisions, setVehicleDecisions] = useState<Record<string, Decision>>(() => {
    const initial: Record<string, Decision> = {};
    for (const item of vehicleApprovals) {
      if (item.decision) initial[item.id] = item.decision;
    }
    return initial;
  });
  const [refunded, setRefunded] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const item of refundRequests) {
      if (item.refunded) initial[item.id] = true;
    }
    return initial;
  });

  const pendingOwners = ownerApplications.filter((item) => !ownerDecisions[item.id]).length;
  const pendingVehicles = vehicleApprovals.filter((item) => !vehicleDecisions[item.id]).length;
  const pendingRefunds = refundRequests.filter((item) => !refunded[item.id]).length;

  function submitAdminAction(
    type: "owner_application" | "vehicle_approval" | "refund_request",
    id: string,
    decision: Decision | boolean,
  ) {
    void fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, id, decision }),
    }).catch(() => {});
  }

  const toggle = (key: QueueKey) => setOpen((current) => (current === key ? null : key));

  const rows: {
    key: QueueKey;
    title: string;
    detail: string;
    detailClass?: string;
    action: string;
  }[] = [
    {
      key: "owners",
      title: "Owner applications",
      detail:
        pendingOwners === 0
          ? "All applications reviewed"
          : `${pluralize(pendingOwners, "renter")} awaiting verification`,
      action: "Review",
    },
    {
      key: "vehicles",
      title: "Vehicle listings",
      detail:
        pendingVehicles === 0
          ? "All listings reviewed"
          : `${pluralize(pendingVehicles, "new bike or car", "new bikes and cars")} pending`,
      action: "Review",
    },
    {
      key: "refunds",
      title: "Paid refund requests",
      detail: pendingRefunds === 0 ? "No refunds pending" : `${pendingRefunds} cancellation flagged`,
      detailClass: pendingRefunds > 0 ? "text-error-text" : undefined,
      action: "Inspect",
    },
  ];

  return (
    <section
      id="approvals"
      aria-labelledby="queues-heading"
      className="scroll-mt-24 rounded-card bg-card p-4 shadow-card"
    >
      <h2 id="queues-heading" className="font-display text-title-md font-semibold text-navy">
        Moderation queues
      </h2>

      <div className="mt-1 flex flex-col">
        {rows.map((row) => {
          const isOpen = open === row.key;
          return (
            <div key={row.key} className="border-t border-border-subtle py-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-label-lg font-semibold text-navy">{row.title}</h3>
                  <p
                    className={cn(
                      "text-pretty text-body-sm tabular-nums",
                      row.detailClass ?? "text-muted",
                    )}
                  >
                    {row.detail}
                  </p>
                </div>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`queue-${row.key}`}
                  onClick={() => toggle(row.key)}
                  className={cn(
                    TOGGLE_BASE,
                    isOpen ? "bg-page text-navy hover:bg-border-subtle" : "bg-lime text-on-lime hover:bg-lime-hover",
                  )}
                >
                  {isOpen ? "Hide" : row.action}
                  <span className="sr-only"> {row.title.toLowerCase()}</span>
                </button>
              </div>

              {isOpen && row.key === "owners" ? (
                <ul id="queue-owners" className="mt-3 flex flex-col gap-2">
                  {ownerApplications.map((application) => {
                    const decision = ownerDecisions[application.id];
                    return (
                      <li
                        key={application.id}
                        className="flex flex-col gap-2 rounded-field bg-page p-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="text-label-lg font-semibold text-navy">
                            {application.name}
                          </p>
                          <p className="text-body-sm tabular-nums text-muted">
                            {application.area} · {application.licence} · applied{" "}
                            {application.submitted}
                          </p>
                        </div>
                        {decision ? (
                          <span className="w-fit">
                            <DecisionBadge decision={decision} />
                          </span>
                        ) : (
                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setOwnerDecisions((previous) => ({
                                  ...previous,
                                  [application.id]: "approved",
                                }));
                                submitAdminAction("owner_application", application.id, "approved");
                              }}
                              className={APPROVE_BUTTON}
                            >
                              <Check className="size-4" aria-hidden="true" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOwnerDecisions((previous) => ({
                                  ...previous,
                                  [application.id]: "rejected",
                                }));
                                submitAdminAction("owner_application", application.id, "rejected");
                              }}
                              className={REJECT_BUTTON}
                            >
                              <X className="size-4" aria-hidden="true" />
                              Reject
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : null}

              {isOpen && row.key === "vehicles" ? (
                <ul id="queue-vehicles" className="mt-3 flex flex-col gap-2">
                  {vehicleApprovals.map((listing) => {
                    const decision = vehicleDecisions[listing.id];
                    return (
                      <li
                        key={listing.id}
                        className="flex flex-col gap-2 rounded-field bg-page p-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="text-label-lg font-semibold text-navy">{listing.title}</p>
                          <p className="text-body-sm tabular-nums text-muted">
                            {listing.owner} · {listing.area} · {listing.category} ·{" "}
                            {formatBDT(listing.pricePerDay)} / day
                          </p>
                        </div>
                        {decision ? (
                          <span className="w-fit">
                            <DecisionBadge decision={decision} />
                          </span>
                        ) : (
                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setVehicleDecisions((previous) => ({
                                  ...previous,
                                  [listing.id]: "approved",
                                }));
                                submitAdminAction("vehicle_approval", listing.id, "approved");
                              }}
                              className={APPROVE_BUTTON}
                            >
                              <Check className="size-4" aria-hidden="true" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setVehicleDecisions((previous) => ({
                                  ...previous,
                                  [listing.id]: "rejected",
                                }));
                                submitAdminAction("vehicle_approval", listing.id, "rejected");
                              }}
                              className={REJECT_BUTTON}
                            >
                              <X className="size-4" aria-hidden="true" />
                              Reject
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : null}

              {isOpen && row.key === "refunds" ? (
                <ul id="queue-refunds" className="mt-3 flex flex-col gap-2">
                  {refundRequests.map((request) => {
                    const done = refunded[request.id];
                    return (
                      <li
                        key={request.id}
                        className="flex flex-col gap-2 rounded-field bg-page p-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="text-label-lg font-semibold tabular-nums text-navy">
                            {request.bookingRef} · {formatBDT(request.amount)}
                          </p>
                          <p className="text-body-sm text-muted">
                            {request.note} · flagged {request.requested}
                          </p>
                        </div>
                        {done ? (
                          <span className="inline-flex w-fit shrink-0 items-center gap-1 rounded-full bg-success-container px-2.5 py-1 text-label-sm font-medium text-on-success-container">
                            <Check className="size-3.5" aria-hidden="true" />
                            Refund recorded
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setRefunded((previous) => ({
                                ...previous,
                                [request.id]: true,
                              }));
                              submitAdminAction("refund_request", request.id, true);
                            }}
                            className={APPROVE_BUTTON}
                          >
                            Mark refunded
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
