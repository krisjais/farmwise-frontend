"use client";

import { useEffect, useRef, useState } from "react";
import type { LayerGroup, Map as LeafletMap, Marker, default as Leaflet } from "leaflet";
import "leaflet/dist/leaflet.css";

type Point = [number, number];
export interface MapListing {
  id: string;
  title: string;
  category?: string;
  publicLocation: { coordinates: Point } | null;
}

export function RentalMap({ origin, radiusKm, assets = [], selectedId, vehicle, path, onSelect,
  label, farmLabel, vehicleLabel, recenterLabel, failureLabel }: {
  origin: Point;
  radiusKm?: number;
  assets?: MapListing[];
  selectedId?: string;
  vehicle?: Point | null;
  path?: Point[] | null;
  onSelect?: (id: string) => void;
  label: string;
  farmLabel: string;
  vehicleLabel?: string;
  recenterLabel: string;
  failureLabel: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const library = useRef<typeof Leaflet | null>(null);
  const layers = useRef<LayerGroup | null>(null);
  const moving = useRef<Marker | null>(null);
  const select = useRef(onSelect);
  const [ready, setReady] = useState(0);
  const [mapError, setMapError] = useState(false);
  useEffect(() => { select.current = onSelect; }, [onSelect]);
  const [lon, lat] = origin;

  useEffect(() => {
    let disposed = false;
    async function draw() {
      const leaflet = (await import("leaflet")).default;
      if (disposed || !container.current) return;
      library.current = leaflet;
      const view = leaflet.map(container.current, { scrollWheelZoom: false }).setView([lat, lon], 13);
      map.current = view;
      leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors", maxZoom: 19,
      }).addTo(view);
      layers.current = leaflet.layerGroup().addTo(view);
      if (radiusKm) {
        const ring = leaflet.circle([lat, lon], { radius: radiusKm * 1000, color: "#007A6E", fillOpacity: 0.08 }).addTo(view);
        view.fitBounds(ring.getBounds(), { padding: [16, 16], animate: false });
      }
      const name = document.createElement("span");
      name.textContent = farmLabel;
      leaflet.circleMarker([lat, lon], { radius: 8, color: "#fff", fillColor: "#007A6E", fillOpacity: 1 })
        .addTo(view).bindTooltip(name);
      setReady((revision) => revision + 1);
    }
    void draw().catch(() => { if (!disposed) setMapError(true); });
    return () => { disposed = true; map.current?.remove(); map.current = null; moving.current = null; };
  }, [lat, lon, radiusKm, farmLabel]);

  useEffect(() => {
    const leaflet = library.current;
    const group = layers.current;
    if (!ready || !leaflet || !group) return;
    group.clearLayers();
    if (path?.length) leaflet.polyline(path.map(([x, y]) => [y, x]), { color: "#007A6E", weight: 4 }).addTo(group);
    for (const asset of assets) {
      if (!asset.publicLocation) continue;
      const [x, y] = asset.publicLocation.coordinates;
      const symbol = asset.category === "tractor" ? "T" : asset.category === "pump" ? "P" : asset.category === "pipes" ? "I" : "E";
      const color = asset.id === selectedId ? "#007A6E" : "#062756";
      const icon = leaflet.divIcon({ className: "", html: `<span style="display:grid;place-items:center;width:28px;height:28px;border:2px solid white;border-radius:50%;background:${color};color:white;font-weight:700">${symbol}</span>`, iconSize: [28, 28] });
      const name = document.createElement("span");
      name.textContent = asset.title;
      leaflet.marker([y, x], { title: asset.title, alt: asset.title, icon })
        .addTo(group).bindTooltip(name).on("click", () => select.current?.(asset.id));
    }
  }, [ready, lat, lon, radiusKm, assets, selectedId, path]);

  const vehicleLon = vehicle?.[0];
  const vehicleLat = vehicle?.[1];
  useEffect(() => {
    const leaflet = library.current;
    const view = map.current;
    if (!ready || !leaflet || !view) return;
    if (vehicleLon === undefined || vehicleLat === undefined) { moving.current?.remove(); moving.current = null; return; }
    const destination = leaflet.latLng(vehicleLat, vehicleLon);
    if (!moving.current) {
      const icon = leaflet.divIcon({ className: "", html: '<span style="display:grid;place-items:center;width:27px;height:27px;border:2px solid white;border-radius:50%;background:#18395d;color:white">●</span>', iconSize: [27, 27] });
      moving.current = leaflet.marker(destination, { icon, title: vehicleLabel, alt: vehicleLabel }).addTo(view);
      view.fitBounds([[lat, lon], [vehicleLat, vehicleLon]], { maxZoom: 15, padding: [30, 30] });
      return;
    }
    const marker = moving.current;
    const start = marker.getLatLng();
    const started = performance.now();
    let frame = 0;
    const animate = (now: number) => {
      const progress = Math.min(1, (now - started) / 450);
      marker.setLatLng([start.lat + (destination.lat - start.lat) * progress, start.lng + (destination.lng - start.lng) * progress]);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) marker.setLatLng(destination);
    else frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [ready, lat, lon, radiusKm, vehicleLon, vehicleLat, vehicleLabel]);

  return <div className="relative isolate">
    <div ref={container} className="relative h-[360px] w-full rounded-xl border border-[#DCE7E1] bg-[#E0F2EF]" aria-label={label} />
    <button type="button" onClick={() => {
      if (vehicleLat !== undefined && vehicleLon !== undefined) map.current?.fitBounds([[lat, lon], [vehicleLat, vehicleLon]], { padding: [30, 30], maxZoom: 15 });
      else map.current?.setView([lat, lon], map.current.getZoom());
    }} className="absolute right-3 top-3 z-[500] rounded-lg bg-white px-3 py-2 text-[13px] font-semibold shadow">{recenterLabel}</button>
    {mapError && <p role="status" className="mt-2 text-[13px] text-[#5C728A]">{failureLabel}</p>}
  </div>;
}

