"use client";

import React, { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type L from "leaflet";

export interface FarmingZone {
  id: string;
  name: string;
  crops: string;
  lat: number;
  lon: number;
  isPilot?: boolean;
}

export const MAHARASHTRA_FARMING_ZONES: FarmingZone[] = [
  { id: "aurangabad", name: "Chhatrapati Sambhajinagar", crops: "Pilot · Rice, Onion, Soybean", lat: 19.88, lon: 75.34, isPilot: true },
  { id: "nashik", name: "Nashik · Niphad", crops: "Onion, Grapes, Vegetables", lat: 20.08, lon: 74.11 },
  { id: "pune", name: "Pune · Baramati", crops: "Sugarcane, Onion, Bajra", lat: 18.15, lon: 74.58 },
  { id: "kolhapur", name: "Kolhapur · Sangli", crops: "Paddy, Sugarcane, Turmeric", lat: 16.72, lon: 74.24 },
  { id: "nagpur", name: "Nagpur · Wardha", crops: "Cotton, Soybean, Oranges", lat: 21.05, lon: 78.85 },
  { id: "amravati", name: "Amravati · Akola", crops: "Soybean, Cotton, Tur", lat: 20.82, lon: 77.38 },
  { id: "solapur", name: "Solapur · Pandharpur", crops: "Jowar, Pomegranate, Pulses", lat: 17.67, lon: 75.55 },
  { id: "konkan", name: "Ratnagiri · Konkan", crops: "Kharif Paddy, Mango", lat: 17.02, lon: 73.32 },
];

interface MaharashtraMapProps {
  lat: number;
  lon: number;
  pinLabel: string;
  layer: "satellite" | "street";
  scope: "maharashtra" | "field";
  fullscreen: boolean;
  onSelectCoords: (lat: number, lon: number) => void;
}

export function MaharashtraMap({
  lat,
  lon,
  pinLabel,
  layer,
  scope,
  fullscreen,
  onSelectCoords,
}: MaharashtraMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const leafletRef = useRef<typeof L | null>(null);
  const layersRef = useRef<L.Layer[]>([]);
  const pinMarkerRef = useRef<L.Marker | null>(null);
  const onSelectRef = useRef(onSelectCoords);
  onSelectRef.current = onSelectCoords;

  // Initialize Leaflet map once on mount
  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (!containerRef.current || mapRef.current) return;
      const leaflet = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;
      leafletRef.current = leaflet;

      const map = leaflet.map(containerRef.current, {
        center: scope === "maharashtra" ? [19.35, 76.75] : [lat, lon],
        zoom: scope === "maharashtra" ? 6 : 13,
        minZoom: 5,
        maxZoom: 18,
        zoomControl: true,
        attributionControl: true,
      });

      map.on("click", (e: L.LeafletMouseEvent) => {
        const nextLat = Number(Math.min(22.1, Math.max(15.6, e.latlng.lat)).toFixed(4));
        const nextLon = Number(Math.min(80.9, Math.max(72.6, e.latlng.lng)).toFixed(4));
        onSelectRef.current(nextLat, nextLon);
      });

      // Farming region highlights across Maharashtra
      MAHARASHTRA_FARMING_ZONES.forEach((zone) => {
        leaflet
          .circle([zone.lat, zone.lon], {
            radius: zone.isPilot ? 38000 : 28000,
            color: zone.isPilot ? "#57B809" : "#10B981",
            weight: zone.isPilot ? 2.5 : 1.5,
            fillColor: zone.isPilot ? "#57B809" : "#007A6E",
            fillOpacity: zone.isPilot ? 0.24 : 0.16,
          })
          .bindTooltip(
            `<div style="font-family:sans-serif;font-size:11px;"><strong>${zone.name}</strong><br/><span style="color:#007A6E;">${zone.crops}</span></div>`,
            { direction: "top", sticky: true }
          )
          .addTo(map);
      });

      mapRef.current = map;
      // Trigger layer & marker setup
      syncLayersAndMarker();
    }

    function syncLayersAndMarker() {
      const map = mapRef.current;
      const leaflet = leafletRef.current;
      if (!map || !leaflet) return;

      layersRef.current.forEach((l) => map.removeLayer(l));
      layersRef.current = [];

      if (layer === "satellite") {
        const imagery = leaflet.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          { maxZoom: 18, attribution: "Imagery © Esri" }
        );
        const roads = leaflet.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}",
          { maxZoom: 18, opacity: 0.85 }
        );
        const places = leaflet.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
          { maxZoom: 18 }
        );
        imagery.addTo(map);
        roads.addTo(map);
        places.addTo(map);
        layersRef.current.push(imagery, roads, places);
      } else {
        const osm = leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 18,
          attribution: "© OpenStreetMap",
        });
        osm.addTo(map);
        layersRef.current.push(osm);
      }

      if (!pinMarkerRef.current) {
        const icon = leaflet.divIcon({
          className: "fw-leaflet-pin",
          html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
            <span style="background:#57B809;color:#fff;font-size:11px;font-weight:700;padding:2px 8px;border-radius:6px;white-space:nowrap;border:1.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);margin-bottom:4px;">${pinLabel}</span>
            <div style="width:20px;height:20px;border-radius:9999px;background:#57B809;border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;">
              <div style="width:6px;height:6px;border-radius:9999px;background:#fff;"></div>
            </div>
          </div>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });
        const marker = leaflet.marker([lat, lon], { icon, draggable: true }).addTo(map);
        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          onSelectRef.current(
            Number(Math.min(22.1, Math.max(15.6, pos.lat)).toFixed(4)),
            Number(Math.min(80.9, Math.max(72.6, pos.lng)).toFixed(4))
          );
        });
        pinMarkerRef.current = marker;
      }
    }

    init();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        pinMarkerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update tile layer when user switches Satellite <-> Street
  useEffect(() => {
    const map = mapRef.current;
    const leaflet = leafletRef.current;
    if (!map || !leaflet) return;

    layersRef.current.forEach((l) => map.removeLayer(l));
    layersRef.current = [];

    if (layer === "satellite") {
      const imagery = leaflet.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 18, attribution: "Imagery © Esri" }
      );
      const roads = leaflet.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 18, opacity: 0.85 }
      );
      const places = leaflet.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 18 }
      );
      imagery.addTo(map);
      roads.addTo(map);
      places.addTo(map);
      layersRef.current.push(imagery, roads, places);
    } else {
      const osm = leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: "© OpenStreetMap",
      });
      osm.addTo(map);
      layersRef.current.push(osm);
    }
  }, [layer]);

  // Update pin position & label when coordinates or village change
  useEffect(() => {
    const leaflet = leafletRef.current;
    const marker = pinMarkerRef.current;
    if (!leaflet || !marker) return;
    marker.setLatLng([lat, lon]);
    marker.setIcon(
      leaflet.divIcon({
        className: "fw-leaflet-pin",
        html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
          <span style="background:#57B809;color:#fff;font-size:11px;font-weight:700;padding:2px 8px;border-radius:6px;white-space:nowrap;border:1.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);margin-bottom:4px;">Your point · ${pinLabel}</span>
          <div style="width:20px;height:20px;border-radius:9999px;background:#57B809;border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;">
            <div style="width:6px;height:6px;border-radius:9999px;background:#fff;"></div>
          </div>
        </div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      })
    );
  }, [lat, lon, pinLabel]);

  // Fly to Whole Maharashtra vs Field Pin when scope toggles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (scope === "maharashtra") {
      map.flyTo([19.35, 76.75], 6, { duration: 0.6 });
    } else {
      map.flyTo([lat, lon], 14, { duration: 0.6 });
    }
  }, [scope, lat, lon]);

  // Resize Leaflet cleanly when entering/exiting fullscreen
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const t = setTimeout(() => map.invalidateSize(), 120);
    return () => clearTimeout(t);
  }, [fullscreen]);

  return (
    <div
      className={`relative rounded-xl overflow-hidden border border-[#DCE7E1] bg-[#0B2239] ${
        fullscreen ? "flex-1 min-h-[320px]" : "h-64"
      }`}
    >
      <div ref={containerRef} className="w-full h-full z-10" />
      <div className="pointer-events-none absolute bottom-2 left-2 z-[400] px-2 py-0.5 rounded bg-[#062756]/85 text-white text-[10px] font-mono-figures">
        {lat.toFixed(4)}° N, {lon.toFixed(4)}° E
      </div>
    </div>
  );
}
