"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { useAuth } from "@/lib/auth";
import { CATEGORIES, PLATFORM } from "@/lib/data";
import {
  createVehicleDoc,
  deleteVehicleDoc,
  listOwnerVehicles,
  updateVehicleDoc,
  uploadVehicleImage,
} from "@/lib/firestore";
import { formatBDT } from "@/lib/format";
import { getOwnerNav } from "@/lib/nav";
import type { VehicleDoc } from "@/lib/types";

export default function OwnerVehiclesPage() {
  const { profile } = useAuth();
  const [vehicles, setVehicles] = useState<VehicleDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState("");

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Sedan");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState(2022);
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [description, setDescription] = useState("");
  const [dailyPrice, setDailyPrice] = useState(3500);
  const [city, setCity] = useState("Dhaka");
  const [area, setArea] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [transmission, setTransmission] = useState<"Automatic" | "Manual">("Automatic");
  const [fuelType, setFuelType] = useState("Octane");
  const [seats, setSeats] = useState(4);
  const [imageUrl, setImageUrl] = useState("/images/vehicle-axio.png");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [availability, setAvailability] = useState(true);

  const loadVehicles = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const list = await listOwnerVehicles(profile.uid);
      setVehicles(list);
    } finally {
      setLoading(false);
    }
  }, [profile]);

  useEffect(() => {
    void loadVehicles();
  }, [loadVehicles]);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    if (!profile) return;
    setSubmitting(true);
    setToast("");

    try {
      let finalImage = imageUrl.trim() || "/images/vehicle-axio.png";
      if (imageFile) {
        finalImage = await uploadVehicleImage(profile.uid, imageFile);
      }

      const type =
        category === "Scooter" || category === "Motorbike" ? "bike" : "car";

      await createVehicleDoc({
        ownerId: profile.uid,
        ownerName: profile.fullName,
        ownerPhone: profile.phone,
        title: title.trim(),
        brand: brand.trim(),
        model: model.trim(),
        year: Number(year),
        category,
        type,
        registrationNumber: registrationNumber.trim(),
        description: description.trim(),
        dailyPrice: Number(dailyPrice),
        location: `${area.trim()}, ${city}`,
        city,
        area: area.trim(),
        zoneId: "banani-gulshan",
        pickupAddress: pickupAddress.trim(),
        transmission,
        fuelType,
        seats: Number(seats),
        images: [finalImage],
        availability,
      });

      setShowForm(false);
      setTitle("");
      setBrand("");
      setModel("");
      setRegistrationNumber("");
      setDescription("");
      setArea("");
      setPickupAddress("");
      setImageFile(null);
      setToast("Vehicle submitted for admin approval.");
      await loadVehicles();
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Failed to add vehicle.");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleAvailability(vehicle: VehicleDoc) {
    await updateVehicleDoc(vehicle.id, { availability: !vehicle.availability });
    await loadVehicles();
  }

  async function handleDelete(vehicle: VehicleDoc) {
    await deleteVehicleDoc(vehicle.id);
    setToast(`Deleted ${vehicle.title}.`);
    await loadVehicles();
  }

  return (
    <RoleGuard allowedRoles={["owner"]}>
      <DashboardShell
        role="Owner"
        navLabel="Owner dashboard navigation"
        items={getOwnerNav("vehicles")}
      >
        <section className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div>
            <h1 className="font-display text-headline-lg font-bold text-navy">
              My vehicles
            </h1>
            <p className="text-body-sm text-navy-muted">
              Add new listings, update daily BDT prices, and toggle availability.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-2.5 text-label-sm font-semibold text-on-lime hover:bg-lime-hover"
          >
            <Plus className="size-4" aria-hidden="true" />
            {showForm ? "Close form" : "Add new vehicle"}
          </button>
        </section>

        {toast ? (
          <p role="status" className="rounded-field bg-success-container px-4 py-2.5 text-body-sm text-on-success-container">
            {toast}
          </p>
        ) : null}

        {showForm ? (
          <form
            onSubmit={handleCreate}
            className="grid gap-3 rounded-card bg-card p-5 shadow-card sm:grid-cols-2"
          >
            <h2 className="font-display text-title-md font-semibold text-navy sm:col-span-2">
              Submit a new vehicle
            </h2>

            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Vehicle name
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Toyota Axio Hybrid 2020"
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Brand
              <input
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Toyota"
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Model
              <input
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Axio Hybrid"
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Manufacturing year
              <input
                type="number"
                required
                min={1995}
                max={2027}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Registration number
              <input
                required
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                placeholder="Dhaka Metro-Ga 21-4582"
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Daily rental price (BDT)
              <input
                type="number"
                required
                min={200}
                value={dailyPrice}
                onChange={(e) => setDailyPrice(Number(e.target.value))}
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              City
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              >
                {PLATFORM.cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Area / Neighbourhood
              <input
                required
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Banani"
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Pickup address
              <input
                required
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                placeholder="Road 11, Block C, Banani, Dhaka"
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Transmission
              <select
                value={transmission}
                onChange={(e) => setTransmission(e.target.value as "Automatic" | "Manual")}
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              >
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Fuel type
              <input
                required
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value)}
                placeholder="Octane"
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Seating capacity
              <input
                type="number"
                required
                min={1}
                max={15}
                value={seats}
                onChange={(e) => setSeats(Number(e.target.value))}
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy">
              Image URL (or upload below)
              <input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="rounded-field border border-border-subtle bg-page px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy sm:col-span-2">
              Upload vehicle photo (optional)
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                className="text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm font-medium text-navy sm:col-span-2">
              Description
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe condition, included helmets/AC, and pickup instructions..."
                className="rounded-field border border-border-subtle bg-page p-3 text-body-sm"
              />
            </label>
            <label className="flex items-center gap-2 text-body-sm text-navy sm:col-span-2">
              <input
                type="checkbox"
                checked={availability}
                onChange={(e) => setAvailability(e.target.checked)}
                className="size-4 accent-navy"
              />
              Available for bookings immediately after approval
            </label>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-lime px-6 py-2.5 text-label-sm font-semibold text-on-lime hover:bg-lime-hover disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit vehicle"}
              </button>
            </div>
          </form>
        ) : null}

        {loading ? (
          <div className="h-40 animate-pulse rounded-card bg-card shadow-card" />
        ) : vehicles.length === 0 ? (
          <section className="rounded-card bg-card p-6 text-center shadow-card">
            <p className="text-body-md text-muted">
              You have no vehicles listed yet. Click &ldquo;Add new vehicle&rdquo; to publish one.
            </p>
          </section>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {vehicles.map((vehicle) => (
              <article
                key={vehicle.id}
                className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-title-md font-semibold text-navy">
                      {vehicle.title}
                    </h2>
                    <p className="text-body-sm text-muted">
                      {vehicle.area}, {vehicle.city} · {vehicle.registrationNumber}
                    </p>
                  </div>
                  <span className="rounded-full bg-page px-2.5 py-1 text-label-sm font-semibold capitalize text-navy">
                    {vehicle.approvalStatus}
                  </span>
                </div>
                <p className="font-display text-title-md font-bold tabular-nums text-navy">
                  {formatBDT(vehicle.dailyPrice)} <span className="text-body-sm font-normal text-muted">/ day</span>
                </p>
                <div className="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-3">
                  <button
                    type="button"
                    onClick={() => void toggleAvailability(vehicle)}
                    className="rounded-full border border-border-subtle bg-page px-3.5 py-1.5 text-label-sm font-semibold text-navy hover:bg-lime-soft"
                  >
                    {vehicle.availability ? "Disable availability" : "Enable availability"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(vehicle)}
                    className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-page px-3.5 py-1.5 text-label-sm font-semibold text-error-text hover:bg-error-container"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
