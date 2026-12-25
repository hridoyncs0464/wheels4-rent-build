"use client";

import { useCallback, useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import {
  deleteVehicleDoc,
  listAllVehicles,
  setVehicleApprovalStatus,
} from "@/lib/firestore";
import { formatBDT } from "@/lib/format";
import { getAdminNav } from "@/lib/nav";
import type { ApprovalStatus, VehicleDoc } from "@/lib/types";

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState<VehicleDoc[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listAllVehicles();
      setVehicles(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadVehicles();
  }, [loadVehicles]);

  async function handleApproval(id: string, status: ApprovalStatus) {
    await setVehicleApprovalStatus(id, status);
    setToast(`Vehicle marked as ${status}.`);
    await loadVehicles();
  }

  async function handleRemove(id: string, title: string) {
    await deleteVehicleDoc(id);
    setToast(`Removed ${title}.`);
    await loadVehicles();
  }

  const filtered = vehicles.filter((v) =>
    filter === "all" ? true : v.approvalStatus === filter,
  );

  return (
    <RoleGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="Admin"
        navLabel="Admin dashboard navigation"
        items={getAdminNav("vehicles")}
      >
        <section className="pt-1">
          <h1 className="font-display text-headline-lg font-bold text-navy">
            Vehicle management
          </h1>
          <p className="text-body-sm text-navy-muted">
            Review submitted vehicles, approve or reject listings, and remove inappropriate entries.
          </p>
        </section>

        {toast ? (
          <p role="status" className="rounded-field bg-success-container px-4 py-2.5 text-body-sm text-on-success-container">
            {toast}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {["all", "pending", "approved", "rejected"].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full px-3.5 py-1.5 text-label-sm font-semibold capitalize ${
                filter === key
                  ? "bg-navy text-on-navy"
                  : "bg-card text-navy shadow-card hover:bg-lime-soft"
              }`}
            >
              {key}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="h-40 animate-pulse rounded-card bg-card shadow-card" />
        ) : filtered.length === 0 ? (
          <section className="rounded-card bg-card p-6 text-center shadow-card">
            <p className="text-body-md text-muted">No vehicles match this filter.</p>
          </section>
        ) : (
          <ul className="flex flex-col gap-3">
            {filtered.map((vehicle) => (
              <li
                key={vehicle.id}
                className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h2 className="font-display text-title-md font-semibold text-navy">
                    {vehicle.title}
                  </h2>
                  <p className="text-body-sm text-muted">
                    Owner: {vehicle.ownerName} ({vehicle.ownerPhone}) · {vehicle.area},{" "}
                    {vehicle.city} · {formatBDT(vehicle.dailyPrice)} / day
                  </p>
                  <p className="text-body-sm text-muted">
                    Reg: {vehicle.registrationNumber} · Status:{" "}
                    <span className="font-semibold capitalize text-navy">
                      {vehicle.approvalStatus}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {vehicle.approvalStatus !== "approved" ? (
                    <button
                      type="button"
                      onClick={() => void handleApproval(vehicle.id, "approved")}
                      className="rounded-full bg-lime px-4 py-1.5 text-label-sm font-semibold text-on-lime hover:bg-lime-hover"
                    >
                      Approve
                    </button>
                  ) : null}
                  {vehicle.approvalStatus !== "rejected" ? (
                    <button
                      type="button"
                      onClick={() => void handleApproval(vehicle.id, "rejected")}
                      className="rounded-full border border-border-subtle bg-page px-4 py-1.5 text-label-sm font-semibold text-error-text hover:bg-error-container"
                    >
                      Reject
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => void handleRemove(vehicle.id, vehicle.title)}
                    className="rounded-full border border-border-subtle bg-page px-4 py-1.5 text-label-sm font-semibold text-navy hover:bg-error-container"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
