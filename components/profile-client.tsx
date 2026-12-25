"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  ChevronRight,
  IdCard,
  LayoutDashboard,
  LogOut,
  Pencil,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { PLATFORM } from "@/lib/data";
import { updateUserProfile } from "@/lib/firestore";
import { getDashboardPathForRole, getRoleLabel } from "@/lib/roles";

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.split("@")[0] || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function ProfileClient() {
  const router = useRouter();
  const { firebaseUser, profile, loading, refreshProfile, signOutUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const [nameInput, setNameInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [cityInput, setCityInput] = useState("Dhaka");
  const [photoInput, setPhotoInput] = useState("");
  const [licenceInput, setLicenceInput] = useState("");

  useEffect(() => {
    if (!profile) return;
    setNameInput(profile.fullName || "");
    setPhoneInput(profile.phone || "");
    setCityInput(profile.city || "Dhaka");
    setPhotoInput(profile.photoURL || "");
    setLicenceInput(profile.licenceNumber || "");
  }, [profile]);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!firebaseUser) return;
    setSaving(true);
    setStatusMessage("");

    try {
      await updateUserProfile(firebaseUser.uid, {
        fullName: nameInput.trim(),
        phone: phoneInput.trim(),
        city: cityInput,
        photoURL: photoInput.trim(),
        licenceNumber: licenceInput.trim() || undefined,
      });
      await refreshProfile();
      setEditing(false);
      setStatusMessage("Profile updated in Cloud Firestore.");
    } catch {
      setStatusMessage("Unable to save profile changes.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    await signOutUser();
    router.push("/signin");
  }

  const displayName = profile?.fullName || firebaseUser?.displayName || "Guest";
  const displayEmail = profile?.email || firebaseUser?.email || "";
  const initials = getInitials(displayName, displayEmail);
  const roleLabel = profile ? getRoleLabel(profile.role) : "Renter";

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-5 pt-1 lg:px-6 lg:pt-4">
      <section className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          <h1 className="font-display text-headline-lg font-bold text-navy">Account</h1>
          <p className="text-body-sm text-navy-muted">
            {firebaseUser
              ? "Your Wheels4Rent profile stored in Cloud Firestore"
              : "Sign in to view and manage your personal profile"}
          </p>
        </div>

        {firebaseUser ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditing((current) => !current);
                setStatusMessage("");
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-card px-4 py-2 text-label-sm font-semibold text-navy shadow-card transition-colors hover:bg-lime-soft"
            >
              <Pencil className="size-4" aria-hidden="true" />
              {editing ? "Cancel" : "Edit profile"}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full bg-navy px-4 py-2 text-label-sm font-semibold text-on-navy transition-opacity hover:opacity-90"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        ) : null}
      </section>

      {statusMessage ? (
        <p role="status" className="rounded-field bg-success-container px-4 py-2.5 text-body-sm text-on-success-container">
          {statusMessage}
        </p>
      ) : null}

      {loading ? (
        <section className="rounded-card bg-card p-5 shadow-card">
          <p className="text-body-sm text-muted">Loading your account details...</p>
        </section>
      ) : !firebaseUser ? (
        <section className="flex flex-col gap-4 rounded-card bg-card p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-title-lg font-semibold text-navy">
              You are not signed in
            </h2>
            <p className="mt-1 text-body-sm text-muted">
              Sign in with Google or email to load your personal profile, role dashboard, and bookings.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/signin"
              className="inline-flex items-center justify-center rounded-full bg-lime px-5 py-2.5 text-label-sm font-semibold text-on-lime transition-colors hover:bg-lime-hover"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center justify-center rounded-full border border-border-subtle bg-page px-5 py-2.5 text-label-sm font-semibold text-navy transition-colors hover:bg-lime-soft"
            >
              Create account
            </Link>
          </div>
        </section>
      ) : (
        <>
          <section
            aria-labelledby="profile-heading"
            className="flex flex-col gap-4 rounded-card bg-card p-5 shadow-card"
          >
            <div className="flex items-center gap-4">
              {profile?.photoURL ? (
                <img
                  src={profile.photoURL}
                  alt={displayName}
                  className="size-16 shrink-0 rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex size-16 shrink-0 items-center justify-center rounded-full bg-navy font-display text-headline-md font-bold text-on-navy"
                >
                  {initials}
                </span>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="profile-heading"
                    className="font-display text-title-lg font-semibold text-navy"
                  >
                    {displayName}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-lime px-2.5 py-1 text-label-sm font-medium text-on-lime">
                    <span className="size-1.5 rounded-full bg-navy" aria-hidden="true" />
                    {roleLabel}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-success-container px-2.5 py-1 text-label-sm font-medium text-on-success-container">
                    {profile?.status ?? "active"}
                  </span>
                </div>
                <p className="text-body-sm text-muted">
                  {profile?.city || "Dhaka"}, Bangladesh
                </p>
              </div>
            </div>

            {editing ? (
              <form
                onSubmit={handleSave}
                className="grid gap-3 border-t border-border-subtle pt-4 sm:grid-cols-2"
              >
                <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
                  Full name
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-md text-navy"
                  />
                </label>
                <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
                  Phone (Bangladesh)
                  <input
                    type="tel"
                    placeholder="01711-000000"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-md text-navy"
                  />
                </label>
                <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
                  City
                  <select
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-md text-navy"
                  >
                    {PLATFORM.cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
                  Profile picture URL
                  <input
                    type="url"
                    placeholder="https://..."
                    value={photoInput}
                    onChange={(e) => setPhotoInput(e.target.value)}
                    className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-md text-navy"
                  />
                </label>
                <label className="flex flex-col gap-1 text-label-sm font-medium text-navy sm:col-span-2">
                  Driving licence number
                  <input
                    type="text"
                    placeholder="DL-DHK-904821"
                    value={licenceInput}
                    onChange={(e) => setLicenceInput(e.target.value)}
                    className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-md text-navy"
                  />
                </label>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-full bg-lime px-5 py-2.5 text-label-sm font-semibold text-on-lime transition-colors hover:bg-lime-hover disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </form>
            ) : (
              <dl className="grid gap-2 border-t border-border-subtle pt-4 sm:grid-cols-3">
                <div className="rounded-field bg-page p-3">
                  <dt className="text-label-sm font-medium text-muted">Email</dt>
                  <dd className="mt-0.5 break-words text-body-md font-medium text-navy">
                    {displayEmail}
                  </dd>
                </div>
                <div className="rounded-field bg-page p-3">
                  <dt className="text-label-sm font-medium text-muted">Phone</dt>
                  <dd className="mt-0.5 text-body-md font-medium tabular-nums text-navy">
                    {profile?.phone || "Not added"}
                  </dd>
                </div>
                <div className="rounded-field bg-page p-3">
                  <dt className="text-label-sm font-medium text-muted">City</dt>
                  <dd className="mt-0.5 text-body-md font-medium text-navy">
                    {profile?.city || "Dhaka"}
                  </dd>
                </div>
              </dl>
            )}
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
                  {profile?.licenceNumber || "Not added yet — click Edit profile to add"}
                </p>
              </div>
            </div>
            <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-success-container px-3 py-1 text-label-sm font-medium text-on-success-container">
              <BadgeCheck className="size-4" aria-hidden="true" />
              {profile?.licenceNumber ? "Submitted" : "Optional"}
            </span>
          </section>

          {profile ? (
            <section className="flex flex-col gap-3 rounded-card bg-card p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-navy text-on-navy">
                  <LayoutDashboard className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-title-md font-semibold text-navy">
                    Your {roleLabel} dashboard
                  </h2>
                  <p className="text-body-sm text-muted">
                    Manage your {profile.role} activity, bookings, and account.
                  </p>
                </div>
              </div>
              <Link
                href={getDashboardPathForRole(profile.role)}
                className="inline-flex w-fit items-center gap-1.5 rounded-full bg-lime px-5 py-2.5 text-label-sm font-semibold text-on-lime transition-colors hover:bg-lime-hover"
              >
                Open dashboard
                <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            </section>
          ) : null}
        </>
      )}
    </main>
  );
}
