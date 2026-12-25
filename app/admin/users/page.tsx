"use client";

import { useCallback, useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { adminUpdateUser, listAllUsers } from "@/lib/firestore";
import { getAdminNav } from "@/lib/nav";
import type { AccountStatus, UserProfile, UserRole } from "@/lib/types";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listAllUsers();
      setUsers(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function handleStatusToggle(user: UserProfile) {
    const nextStatus: AccountStatus =
      user.status === "active" ? "suspended" : "active";
    await adminUpdateUser(user.uid, { status: nextStatus });
    setToast(`${user.fullName} is now ${nextStatus}.`);
    await loadUsers();
  }

  async function handleRoleChange(user: UserProfile, nextRole: UserRole) {
    await adminUpdateUser(user.uid, { role: nextRole });
    setToast(`Updated ${user.fullName} role to ${nextRole}.`);
    await loadUsers();
  }

  const filtered = users.filter((u) => {
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.phone.toLowerCase().includes(q);
    return matchesRole && matchesQuery;
  });

  return (
    <RoleGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="Admin"
        navLabel="Admin dashboard navigation"
        items={getAdminNav("users")}
      >
        <section className="pt-1">
          <h1 className="font-display text-headline-lg font-bold text-navy">
            User management
          </h1>
          <p className="text-body-sm text-navy-muted">
            Search users, inspect profiles, change roles, and suspend or activate accounts.
          </p>
        </section>

        {toast ? (
          <p role="status" className="rounded-field bg-success-container px-4 py-2.5 text-body-sm text-on-success-container">
            {toast}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-w-[220px] flex-1 rounded-full border border-border-subtle bg-card px-4 py-2 text-body-sm shadow-card"
          />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-full border border-border-subtle bg-card px-4 py-2 text-body-sm shadow-card"
          >
            <option value="all">All roles</option>
            <option value="renter">Renters</option>
            <option value="owner">Owners</option>
            <option value="admin">Admins</option>
          </select>
        </div>

        {loading ? (
          <div className="h-40 animate-pulse rounded-card bg-card shadow-card" />
        ) : (
          <div className="overflow-x-auto rounded-card bg-card shadow-card">
            <table className="w-full text-left text-body-sm">
              <thead className="border-b border-border-subtle text-label-sm text-muted">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filtered.map((user) => (
                  <tr key={user.uid}>
                    <td className="p-3">
                      <p className="font-semibold text-navy">{user.fullName}</p>
                      <p className="text-muted">{user.email}</p>
                    </td>
                    <td className="p-3 tabular-nums text-navy">{user.phone || "—"}</td>
                    <td className="p-3">
                      <select
                        value={user.role}
                        onChange={(e) =>
                          void handleRoleChange(user, e.target.value as UserRole)
                        }
                        className="rounded-field border border-border-subtle bg-page px-2 py-1 text-label-sm font-medium"
                      >
                        <option value="renter">renter</option>
                        <option value="owner">owner</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-label-sm font-medium ${
                          user.status === "active"
                            ? "bg-success-container text-on-success-container"
                            : "bg-error-container text-on-error-container"
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => void handleStatusToggle(user)}
                        className="rounded-full border border-border-subtle bg-page px-3 py-1 text-label-sm font-semibold text-navy hover:bg-lime-soft"
                      >
                        {user.status === "active" ? "Suspend" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
