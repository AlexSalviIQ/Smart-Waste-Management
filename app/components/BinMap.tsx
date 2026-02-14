"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Bin } from "../lib/data";
import { getStatusColor } from "../lib/data";

/* ── helpers ─────────────────────────────────────────────────── */

function getMarkerSize(zoom: number): number {
  if (zoom <= 12) return 16;
  if (zoom >= 17) return 36;
  return Math.round(16 + ((zoom - 12) / 5) * 20);
}

function createBinIcon(bin: Bin, index: number, showRoute: boolean, zoom: number) {
  const color = getStatusColor(bin.status);
  const isCritical = bin.status === "critical" || bin.status === "overflow";
  const size = getMarkerSize(zoom);
  const half = Math.round(size / 2);
  const dotSize = Math.max(6, Math.round(size * 0.28));
  const fontSize = Math.max(9, Math.round(size * 0.32));

  const label = showRoute
    ? `<span style="color:#fff;font-size:${fontSize}px;font-weight:700;text-shadow:0 1px 2px rgba(0,0,0,.6)">${index + 1}</span>`
    : `<div style="width:${dotSize}px;height:${dotSize}px;border-radius:50%;background:rgba(255,255,255,.9);box-shadow:0 0 4px rgba(255,255,255,.5)"></div>`;

  const borderWidth = Math.max(2, Math.round(size * 0.08));

  return L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [half, half],
    popupAnchor: [0, -half],
    html: `
      <div style="
        width:${size}px;height:${size}px;border-radius:50%;
        display:flex;align-items:center;justify-content:center;
        background:radial-gradient(circle at 35% 35%,${color},${color}cc);
        border:${borderWidth}px solid ${color}40;
        box-shadow:0 0 ${Math.round(size * 0.3)}px ${color}50,0 2px ${Math.round(size * 0.2)}px rgba(0,0,0,.4);
        transition:transform .2s,box-shadow .2s;cursor:pointer;position:relative;
      ">
        ${label}
        ${
          isCritical
            ? `<div style="
                position:absolute;inset:-${Math.round(size * 0.14)}px;border-radius:50%;
                border:2px solid ${color};
                animation:leafletPulse 2s ease-in-out infinite;
                pointer-events:none;
              "></div>`
            : ""
        }
      </div>`,
  });
}

function popupHTML(bin: Bin, index: number, showRoute: boolean) {
  const color = getStatusColor(bin.status);
  return `
    <div style="min-width:200px;font-family:Inter,system-ui,sans-serif;padding:4px 0;">
      <p style="font-weight:700;font-size:14px;margin:0 0 2px;color:#202124">${bin.name}</p>
      <p style="font-size:12px;color:#5f6368;margin:0 0 10px">${bin.location}</p>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <span style="font-size:12px;color:#3c4043">Fill Level</span>
        <span style="font-weight:700;color:${color};font-size:15px">${bin.fillLevel}%</span>
      </div>
      <div style="width:100%;height:8px;background:#e8eaed;border-radius:999px;overflow:hidden">
        <div style="width:${bin.fillLevel}%;height:100%;background:${color};border-radius:999px;transition:width .5s ease"></div>
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:10px;font-size:11px;color:#5f6368">
        <span>${bin.capacity}L · ${bin.type}</span>
        <span style="padding:2px 8px;border-radius:999px;font-size:10px;font-weight:600;background:${color}20;color:${color}">${bin.status}</span>
      </div>
      ${showRoute ? `<p style="font-size:11px;color:#10b981;font-weight:600;margin:10px 0 0">Route Stop #${index + 1}</p>` : ""}
    </div>`;
}

/* ── zoom tracker ───────────────────────────────────────────── */

function ZoomTracker({ onZoomChange }: { onZoomChange: (zoom: number) => void }) {
  const map = useMapEvents({
    zoomend: () => {
      onZoomChange(map.getZoom());
    },
  });

  useEffect(() => {
    onZoomChange(map.getZoom());
  }, [map, onZoomChange]);

  return null;
}

/* ── auto-fit helper ─────────────────────────────────────────── */

function FitBounds({ bins }: { bins: Bin[] }) {
  const map = useMap();
  useEffect(() => {
    if (bins.length === 0) return;
    const bounds = L.latLngBounds(bins.map((b) => [b.lat, b.lng]));
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 17 });
  }, [bins, map]);
  return null;
}

/* ── props ───────────────────────────────────────────────────── */

interface BinMapProps {
  bins: Bin[];
  height?: string;
  onBinClick?: (bin: Bin) => void;
  showRoute?: boolean;
}

/* ── component ───────────────────────────────────────────────── */

export default function BinMap({
  bins,
  height = "400px",
  onBinClick,
  showRoute = false,
}: BinMapProps) {
  const [zoom, setZoom] = useState(15);

  const center: [number, number] = useMemo(() => {
    if (bins.length === 0) return [19.0222, 72.8561];
    return [
      bins.reduce((a, b) => a + b.lat, 0) / bins.length,
      bins.reduce((a, b) => a + b.lng, 0) / bins.length,
    ];
  }, [bins]);

  const routePositions: [number, number][] = useMemo(
    () => bins.map((b) => [b.lat, b.lng]),
    [bins],
  );

  return (
    <>
      {/* global styles for popups + pulse animation */}
      <style>{`
        @keyframes leafletPulse {
          0%,100%{transform:scale(1);opacity:1}
          50%{transform:scale(1.5);opacity:0}
        }
        .leaflet-popup-content-wrapper {
          background:#ffffff!important;
          border:1px solid #e0e0e0!important;
          border-radius:8px!important;
          box-shadow:0 2px 12px rgba(0,0,0,.15),0 0 0 1px rgba(0,0,0,.05)!important;
          color:#202124!important;
        }
        .leaflet-popup-tip {
          background:#ffffff!important;
          border:1px solid #e0e0e0!important;
        }
        .leaflet-popup-close-button {
          color:#5f6368!important;
          font-size:18px!important;
        }
        .leaflet-popup-close-button:hover {
          color:#202124!important;
          background:transparent!important;
        }
        .leaflet-control-zoom a {
          background:#ffffff!important;
          color:#666!important;
          border-color:#e0e0e0!important;
        }
        .leaflet-control-zoom a:hover {
          background:#f5f5f5!important;
        }
        .leaflet-control-attribution {
          display:none!important;
        }
      `}</style>

      <div
        className="rounded-xl overflow-hidden"
        style={{ height, border: "1px solid var(--border-color)" }}
      >
        <MapContainer
          center={center}
          zoom={15}
          scrollWheelZoom
          style={{ height: "100%", width: "100%", background: "#1a1a2e" }}
          zoomControl={true}
          attributionControl={false}
        >
          {/* Google satellite + labels hybrid */}
          <TileLayer
            url="https://mt1.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}"
            maxZoom={20}
          />

          <FitBounds bins={bins} />
          <ZoomTracker onZoomChange={setZoom} />

          {/* Route line */}
          {showRoute && bins.length > 1 && (
            <>
              <Polyline
                positions={routePositions}
                pathOptions={{
                  color: "#10b981",
                  weight: 8,
                  opacity: 0.2,
                  lineCap: "round",
                  lineJoin: "round",
                }}
              />
              <Polyline
                positions={routePositions}
                pathOptions={{
                  color: "#10b981",
                  weight: 3,
                  opacity: 0.8,
                  dashArray: "8 8",
                  lineCap: "round",
                  lineJoin: "round",
                }}
              />
            </>
          )}

          {/* Markers */}
          {bins.map((bin, i) => (
            <Marker
              key={bin.id}
              position={[bin.lat, bin.lng]}
              icon={createBinIcon(bin, i, showRoute, zoom)}
              eventHandlers={{
                click: () => onBinClick?.(bin),
              }}
            >
              <Popup maxWidth={260} closeButton>
                <div
                  dangerouslySetInnerHTML={{
                    __html: popupHTML(bin, i, showRoute),
                  }}
                />
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </>
  );
}
