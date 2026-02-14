"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Bin } from "../lib/data";
import { getStatusColor } from "../lib/data";

/* ── Existing bin icon ──────────────────────────────────── */
function existingBinIcon(bin: Bin) {
  const color = getStatusColor(bin.status);
  return L.divIcon({
    className: "",
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    html: `<div style="
      width:20px;height:20px;border-radius:50%;
      background:${color};border:2px solid ${color}40;
      box-shadow:0 0 8px ${color}50;opacity:0.6;
    "></div>`,
  });
}

/* ── New pin icon ───────────────────────────────────────── */
function newPinIcon() {
  return L.divIcon({
    className: "",
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    html: `<div style="position:relative;">
      <div style="
        width:32px;height:32px;
        background:linear-gradient(135deg,#10b981,#059669);
        border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        box-shadow:0 4px 12px rgba(16,185,129,0.4);
        display:flex;align-items:center;justify-content:center;
      ">
        <div style="
          width:12px;height:12px;border-radius:50%;
          background:white;transform:rotate(45deg);
        "></div>
      </div>
    </div>`,
  });
}

/* ── Click handler ─────────────────────────────────────── */
function ClickHandler({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

/* ── Auto-center on selected point ──────────────────────── */
function CenterOn({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.panTo([lat, lng]);
  }, [lat, lng, map]);
  return null;
}

/* ── Props ──────────────────────────────────────────────── */
interface BinMapPickerProps {
  existingBins: Bin[];
  selectedLocation: { lat: number; lng: number } | null;
  onLocationSelect: (lat: number, lng: number) => void;
  height?: string;
}

export default function BinMapPicker({
  existingBins,
  selectedLocation,
  onLocationSelect,
  height = "250px",
}: BinMapPickerProps) {
  const center: [number, number] = useMemo(() => {
    if (selectedLocation) return [selectedLocation.lat, selectedLocation.lng];
    if (existingBins.length === 0) return [19.0222, 72.8561];
    return [
      existingBins.reduce((a, b) => a + b.lat, 0) / existingBins.length,
      existingBins.reduce((a, b) => a + b.lng, 0) / existingBins.length,
    ];
  }, [existingBins, selectedLocation]);

  const handleClick = useCallback(
    (lat: number, lng: number) => {
      onLocationSelect(lat, lng);
    },
    [onLocationSelect],
  );

  return (
    <>
      <style>{`
        .picker-map .leaflet-control-attribution { display:none!important; }
      `}</style>
      <div className="rounded-xl overflow-hidden picker-map" style={{ height, border: "1px solid var(--border-color)" }}>
        <MapContainer
          center={center}
          zoom={16}
          scrollWheelZoom
          style={{ height: "100%", width: "100%", background: "#1a1a2e" }}
          zoomControl={true}
          attributionControl={false}
        >
          <TileLayer
            url="https://mt1.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}"
            maxZoom={20}
          />
          <ClickHandler onMapClick={handleClick} />
          {selectedLocation && <CenterOn lat={selectedLocation.lat} lng={selectedLocation.lng} />}

          {/* Existing bins (dimmed) */}
          {existingBins.map((bin) => (
            <Marker key={bin.id} position={[bin.lat, bin.lng]} icon={existingBinIcon(bin)} />
          ))}

          {/* New selected location */}
          {selectedLocation && (
            <Marker position={[selectedLocation.lat, selectedLocation.lng]} icon={newPinIcon()} />
          )}
        </MapContainer>
      </div>
      <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
        {selectedLocation
          ? `📍 ${selectedLocation.lat.toFixed(5)}, ${selectedLocation.lng.toFixed(5)}`
          : "Click on the map to select bin location"}
      </p>
    </>
  );
}
