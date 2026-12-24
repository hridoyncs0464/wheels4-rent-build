"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { Bike, Car, Layers, LocateFixed, Minus, Plus } from "lucide-react";
import "leaflet/dist/leaflet.css";
import type { Vehicle } from "@/lib/data";
import { formatBDT } from "@/lib/format";
import { USER_LOCATION, getVehicleLocation } from "@/lib/map";
import { cn } from "@/lib/utils";

const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/** Approximate price-pill footprint used to detect overlapping pins. */
const PILL_WIDTH = 92;
const PILL_HEIGHT = 34;
const LANE_OFFSETS = [0, -40, 40, -80, 80, -120, 120];

interface Rect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface AnchoredVehicle {
  vehicle: Vehicle;
  x: number;
  y: number;
}

interface PinGroup {
  members: AnchoredVehicle[];
  x: number;
  y: number;
  offsetY: number;
}

function rectAt(x: number, y: number): Rect {
  return {
    left: x - PILL_WIDTH / 2 - 3,
    right: x + PILL_WIDTH / 2 + 3,
    top: y - PILL_HEIGHT / 2 - 3,
    bottom: y + PILL_HEIGHT / 2 + 3,
  };
}

function overlaps(a: Rect, b: Rect): boolean {
  return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
}

function useMapRevision(map: L.Map) {
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const bump = () => setRevision((value) => value + 1);
    map.on("move zoom viewreset resize", bump);
    return () => {
      map.off("move zoom viewreset resize", bump);
    };
  }, [map]);

  return revision;
}

function MapPins({
  map,
  vehicles,
  selectedId,
  onSelect,
}: {
  map: L.Map;
  vehicles: Vehicle[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const revision = useMapRevision(map);

  const { groups, userPoint } = useMemo(() => {
    void revision;
    const bounds = map.getBounds().pad(0.02);
    const mapSize = map.getSize();

    const userLatLng = L.latLng(USER_LOCATION);
    const userPoint = bounds.contains(userLatLng)
      ? map.latLngToContainerPoint(userLatLng)
      : null;

    // 1. Project every ride that is currently in view.
    const ordered = [...vehicles].sort((a, b) => a.title.localeCompare(b.title));
    const anchors: AnchoredVehicle[] = [];
    for (const vehicle of ordered) {
      const latLng = L.latLng(getVehicleLocation(vehicle));
      if (!bounds.contains(latLng)) continue;
      const point = map.latLngToContainerPoint(latLng);
      anchors.push({ vehicle, x: point.x, y: point.y });
    }

    // 2. Merge rides whose price pills would sit on top of each other.
    const rawGroups: { members: AnchoredVehicle[]; rect: Rect }[] = [];
    for (const anchor of anchors) {
      const rect = rectAt(anchor.x, anchor.y);
      const hit = rawGroups.find((group) => overlaps(group.rect, rect));
      if (hit) {
        hit.members.push(anchor);
        hit.rect = {
          left: Math.min(hit.rect.left, rect.left),
          right: Math.max(hit.rect.right, rect.right),
          top: Math.min(hit.rect.top, rect.top),
          bottom: Math.max(hit.rect.bottom, rect.bottom),
        };
      } else {
        rawGroups.push({ members: [anchor], rect });
      }
    }

    // 3. Drop each group at its anchor (or centroid) and nudge it into the
    //    first free lane so it never covers the "You" marker or another pin.
    const placed: Rect[] = [];
    if (userPoint) {
      placed.push({
        left: userPoint.x - 26,
        right: userPoint.x + 26,
        top: userPoint.y - 20,
        bottom: userPoint.y + 40,
      });
    }

    const groups: PinGroup[] = [];
    for (const group of rawGroups) {
      const x = group.members.reduce((sum, item) => sum + item.x, 0) / group.members.length;
      const y = group.members.reduce((sum, item) => sum + item.y, 0) / group.members.length;

      let offsetY = 0;
      for (const lane of LANE_OFFSETS) {
        const rect = rectAt(x, y + lane);
        const fitsMap =
          rect.left >= 0 && rect.right <= mapSize.x && rect.top >= 0 && rect.bottom <= mapSize.y;
        if (!fitsMap) continue;
        if (placed.some((other) => overlaps(other, rect))) continue;
        placed.push(rect);
        offsetY = lane;
        break;
      }

      groups.push({ members: group.members, x, y, offsetY });
    }

    return { groups, userPoint };
  }, [map, revision, vehicles]);

  function zoomInto(group: PinGroup) {
    const bounds = L.latLngBounds(
      group.members.map((item) => L.latLng(getVehicleLocation(item.vehicle))),
    );
    map.flyToBounds(bounds, { padding: [64, 64], duration: 0.6, maxZoom: 16 });
  }

  const pinButtonClass = (selected: boolean) =>
    cn(
      "pointer-events-auto absolute inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-label-sm font-medium shadow-[0_4px_24px_rgba(20,27,45,0.22)] transition-[transform,background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page",
      selected
        ? "z-10 scale-105 bg-lime text-on-lime ring-2 ring-navy"
        : "bg-navy text-on-navy hover:scale-105",
    );

  return (
    <div className="pointer-events-none absolute inset-0 z-[650] overflow-hidden">
      {userPoint ? (
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: userPoint.x, top: userPoint.y }}
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-lime/40">
            <span className="size-3.5 rounded-full border-2 border-card bg-navy" />
          </span>
          <span className="absolute left-1/2 top-full mt-0.5 -translate-x-1/2 rounded-full bg-card px-2 py-0.5 text-label-sm font-medium text-navy shadow-[0_4px_24px_rgba(20,27,45,0.12)]">
            You
          </span>
        </div>
      ) : null}

      {groups.map((group) => {
        const isCluster = group.members.length > 1;
        const single = group.members[0];
        const selected = !isCluster && single.vehicle.id === selectedId;

        return (
          <div key={isCluster ? `cluster-${single.vehicle.id}` : single.vehicle.id}>
            {group.offsetY !== 0 ? (
              <span
                aria-hidden="true"
                className="absolute w-0.5 -translate-x-1/2 rounded-full bg-navy/30"
                style={{
                  left: group.x,
                  top: Math.min(group.y, group.y + group.offsetY),
                  height: Math.abs(group.offsetY),
                }}
              />
            ) : null}

            {isCluster ? (
              <button
                type="button"
                onClick={() => zoomInto(group)}
                aria-label={`${group.members.length} rides here. Zoom in to see prices.`}
                className={pinButtonClass(false)}
                style={{ left: group.x, top: group.y + group.offsetY }}
              >
                <Layers className="size-[15px]" aria-hidden="true" />
                <span className="tabular-nums">{group.members.length} rides</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSelect(single.vehicle.id)}
                aria-pressed={selected}
                aria-label={`${single.vehicle.title}, ${formatBDT(single.vehicle.pricePerDay)} per day in ${single.vehicle.area}`}
                className={pinButtonClass(selected)}
                style={{ left: group.x, top: group.y + group.offsetY }}
              >
                {single.vehicle.type === "car" ? (
                  <Car className="size-[15px]" aria-hidden="true" />
                ) : (
                  <Bike className="size-[15px]" aria-hidden="true" />
                )}
                <span className="tabular-nums">{formatBDT(single.vehicle.pricePerDay)}</span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

function MapControls({ map, vehicles }: { map: L.Map; vehicles: Vehicle[] }) {
  function showNearbyRides() {
    if (vehicles.length === 0) {
      map.flyTo(L.latLng(USER_LOCATION), 14, { duration: 0.6 });
      return;
    }
    const bounds = L.latLngBounds(
      vehicles.map((vehicle) => L.latLng(getVehicleLocation(vehicle))),
    );
    bounds.extend(L.latLng(USER_LOCATION));
    map.flyToBounds(bounds, { padding: [52, 52], duration: 0.6 });
  }

  return (
    <>
      <div className="absolute right-3 top-3 z-[700] flex flex-col overflow-hidden rounded-full bg-card text-navy shadow-[0_4px_24px_rgba(20,27,45,0.16)]">
        <button
          type="button"
          onClick={() => map.zoomIn()}
          aria-label="Zoom in"
          className="flex size-10 items-center justify-center transition-colors hover:bg-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy"
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
        <span className="mx-auto h-px w-5 bg-border-subtle" aria-hidden="true" />
        <button
          type="button"
          onClick={() => map.zoomOut()}
          aria-label="Zoom out"
          className="flex size-10 items-center justify-center transition-colors hover:bg-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy"
        >
          <Minus className="size-4" aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        onClick={showNearbyRides}
        aria-label="Center map on your location and nearby rides"
        className="absolute bottom-3 right-3 z-[700] flex size-10 items-center justify-center rounded-full bg-card text-navy shadow-[0_4px_24px_rgba(20,27,45,0.16)] transition-colors hover:bg-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
      >
        <LocateFixed className="size-5" aria-hidden="true" />
      </button>
    </>
  );
}

export function ExploreMapCanvas({
  vehicles,
  selectedId,
  onSelect,
}: {
  vehicles: Vehicle[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<L.Map | null>(null);
  // The map first fits to these rides, then to whatever the filters leave visible.
  const initialVehiclesRef = useRef(vehicles);
  const fitBoundsRef = useRef<L.LatLngBounds | null>(null);
  const fittedMapRef = useRef<L.Map | null>(null);
  const visibleIdsRef = useRef("");

  useEffect(() => {
    const container = containerRef.current;
    const wrapper = wrapperRef.current;
    if (!container) return;

    const instance = L.map(container, {
      zoomSnap: 0.25,
      minZoom: 10,
      maxZoom: 16,
      scrollWheelZoom: false,
      zoomControl: false,
      attributionControl: false,
    });

    L.control.attribution({ position: "bottomleft", prefix: false }).addTo(instance);
    L.tileLayer(TILE_URL, {
      attribution: TILE_ATTRIBUTION,
      className: "map-tiles",
      maxZoom: 19,
      crossOrigin: "anonymous",
    }).addTo(instance);

    const bounds = L.latLngBounds([]);
    bounds.extend(L.latLng(USER_LOCATION));
    initialVehiclesRef.current.forEach((vehicle) =>
      bounds.extend(L.latLng(getVehicleLocation(vehicle))),
    );
    fitBoundsRef.current = bounds;
    visibleIdsRef.current = initialVehiclesRef.current.map((vehicle) => vehicle.id).join(",");
    instance.fitBounds(bounds, { padding: [52, 52] });

    // Until the visitor moves the map themselves, keep the current rides in
    // frame when the container changes size (rotation, window resize, reflow).
    let interacted = false;
    const markInteracted = () => {
      interacted = true;
    };
    wrapper?.addEventListener("pointerdown", markInteracted);
    wrapper?.addEventListener("keydown", markInteracted);

    const resizeObserver = new ResizeObserver(() => {
      instance.invalidateSize();
      if (!interacted && fitBoundsRef.current) {
        instance.fitBounds(fitBoundsRef.current, { padding: [52, 52] });
      }
    });
    resizeObserver.observe(container);

    setMap(instance);
    return () => {
      resizeObserver.disconnect();
      wrapper?.removeEventListener("pointerdown", markInteracted);
      wrapper?.removeEventListener("keydown", markInteracted);
      fitBoundsRef.current = null;
      setMap(null);
      instance.remove();
    };
  }, []);

  // Searching or switching between cars and bikes re-frames the rides that remain.
  useEffect(() => {
    if (!map) return;
    if (fittedMapRef.current !== map) {
      fittedMapRef.current = map;
      return;
    }
    const ids = vehicles.map((vehicle) => vehicle.id).join(",");
    if (ids === visibleIdsRef.current) return;
    visibleIdsRef.current = ids;
    if (vehicles.length === 0) return;

    const bounds = L.latLngBounds(
      vehicles.map((vehicle) => L.latLng(getVehicleLocation(vehicle))),
    );
    fitBoundsRef.current = bounds;
    map.flyToBounds(bounds, { padding: [56, 56], maxZoom: 13.5, duration: 0.6 });
  }, [map, vehicles]);

  return (
    <div
      ref={wrapperRef}
      className="relative isolate z-0 h-96 w-full overflow-hidden rounded-card border border-border-subtle shadow-card sm:h-[420px]"
    >
      <div ref={containerRef} className="h-full w-full" />
      {map ? (
        <>
          <MapPins map={map} vehicles={vehicles} selectedId={selectedId} onSelect={onSelect} />
          <MapControls map={map} vehicles={vehicles} />
        </>
      ) : null}
    </div>
  );
}
