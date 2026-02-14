"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import {
  Plus,
  Search,
  MapPin,
  X,
  Map,
  List,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { getStatusColor } from "../lib/data";
import type { Bin } from "../lib/data";

const BinMap = dynamic(() => import("../components/BinMap"), { ssr: false });
const BinMapPicker = dynamic(() => import("../components/BinMapPicker"), { ssr: false });

export default function RegistryPage() {
  const { bins, addBin } = useApp();
  const { role } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedBin, setSelectedBin] = useState<Bin | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "map">("table");

  // Create bin form state
  const [newBinName, setNewBinName] = useState("");
  const [newBinLocation, setNewBinLocation] = useState("");
  const [newBinDepartment, setNewBinDepartment] = useState("");
  const [newBinZone, setNewBinZone] = useState("Zone A");
  const [newBinType, setNewBinType] = useState<"general" | "recyclable" | "organic" | "hazardous">("general");
  const [newBinCoords, setNewBinCoords] = useState<{ lat: number; lng: number } | null>(null);

  const filtered = bins.filter((bin) => {
    const matchesSearch =
      bin.name.toLowerCase().includes(search.toLowerCase()) ||
      bin.location.toLowerCase().includes(search.toLowerCase()) ||
      bin.department.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || bin.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateBin = () => {
    if (!newBinName || !newBinLocation || !newBinCoords) return;
    addBin({
      name: newBinName,
      location: newBinLocation,
      department: newBinDepartment || "General",
      zone: newBinZone,
      lat: newBinCoords.lat,
      lng: newBinCoords.lng,
      capacity: 150,
      type: newBinType,
    });
    setShowAddModal(false);
    setNewBinName("");
    setNewBinLocation("");
    setNewBinDepartment("");
    setNewBinCoords(null);
  };

  return (
    <div className="animate-fadeInUp">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
            <Plus size={24} style={{ color: "#10b981" }} />
            Create Bin
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            Manage all {bins.length} campus bins • Data updates live
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setViewMode(viewMode === "table" ? "map" : "table")}
            className="btn-secondary text-xs"
          >
            {viewMode === "table" ? <><Map size={14} /> Map View</> : <><List size={14} /> Table View</>}
          </button>
          {role === "admin" && (
            <button onClick={() => setShowAddModal(true)} className="btn-primary text-xs">
              <Plus size={14} /> Create New Bin
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 z-10 pointer-events-none" style={{ color: "var(--text-muted)" }} />
          <input
            type="text"
            placeholder="Search bins by name, location, department..."
            className="input"
            style={{ paddingLeft: "44px" }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {["all", "normal", "warning", "critical", "overflow"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className="px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all"
              style={{
                background: statusFilter === status ? "var(--accent-glow)" : "var(--bg-card)",
                color: statusFilter === status ? "#10b981" : "var(--text-muted)",
                border: `1px solid ${statusFilter === status ? "rgba(16,185,129,0.3)" : "var(--border-color)"}`,
              }}
            >
              {status === "all" ? "All" : status.charAt(0).toUpperCase() + status.slice(1)}
              {status === "all" && ` (${bins.length})`}
            </button>
          ))}
        </div>
      </div>

      {viewMode === "map" ? (
        <div className="mb-6">
          <BinMap bins={filtered} height="500px" onBinClick={(bin) => setSelectedBin(bin)} />
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Bin ID</th>
                  <th>Location</th>
                  <th>Department</th>
                  <th>Zone</th>
                  <th>Type</th>
                  <th>Fill Level</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((bin) => (
                  <tr key={bin.id} onClick={() => setSelectedBin(bin)} className="cursor-pointer">
                    <td className="font-bold" style={{ color: "var(--text-primary)" }}>{bin.name}</td>
                    <td>{bin.location}</td>
                    <td>{bin.department}</td>
                    <td>{bin.zone}</td>
                    <td className="capitalize">{bin.type}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="fill-gauge" style={{ width: 60, height: 6 }}>
                          <div className="fill-gauge-bar" style={{
                            width: `${bin.fillLevel}%`,
                            background: getStatusColor(bin.status),
                            height: "100%",
                            transition: "width 0.8s ease",
                          }} />
                        </div>
                        <span className="text-xs font-bold" style={{ color: getStatusColor(bin.status) }}>{bin.fillLevel}%</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-${bin.status}`}>
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: getStatusColor(bin.status) }}></span>
                        {bin.status}
                      </span>
                    </td>
                    <td>
                      <button className="text-xs" style={{ color: "#10b981" }}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedBin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }} onClick={() => setSelectedBin(null)}>
          <div className="card w-full max-w-md animate-fadeInUp" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>{selectedBin.name}</h3>
              <button onClick={() => setSelectedBin(null)} style={{ color: "var(--text-muted)" }}><X size={20} /></button>
            </div>

            <div className="text-center mb-4">
              <div className="circular-gauge mx-auto mb-2" style={{ width: 100, height: 100 }}>
                <svg width="100" height="100" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="var(--bg-input)" strokeWidth="8" />
                  <circle cx="50" cy="50" r="42" fill="none" stroke={getStatusColor(selectedBin.status)} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(selectedBin.fillLevel / 100) * 264} 264`} style={{ transition: "stroke-dasharray 0.8s ease" }} />
                </svg>
                <span className="absolute text-xl font-bold" style={{ color: "var(--text-primary)" }}>{selectedBin.fillLevel}%</span>
              </div>
            </div>

            <div className="space-y-3">
              {[
                { label: "Location", value: selectedBin.location },
                { label: "Department", value: selectedBin.department },
                { label: "Zone", value: selectedBin.zone },
                { label: "Capacity", value: `${selectedBin.capacity}L` },
                { label: "Type", value: selectedBin.type },
                { label: "Coordinates", value: `${selectedBin.lat.toFixed(4)}, ${selectedBin.lng.toFixed(4)}` },
              ].map((item) => (
                <div key={item.label} className="flex justify-between text-sm">
                  <span style={{ color: "var(--text-muted)" }}>{item.label}</span>
                  <span className="capitalize font-medium" style={{ color: "var(--text-primary)" }}>{item.value}</span>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <BinMap bins={[selectedBin]} height="180px" />
            </div>
          </div>
        </div>
      )}

      {/* Create Bin Modal — with Map Picker */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }} onClick={() => setShowAddModal(false)}>
          <div className="card w-full max-w-lg animate-fadeInUp max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>Create New Bin</h3>
              <button onClick={() => setShowAddModal(false)} style={{ color: "var(--text-muted)" }}><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <input
                className="input"
                placeholder="Bin Name (e.g., BIN-113)"
                value={newBinName}
                onChange={(e) => setNewBinName(e.target.value)}
              />
              <input
                className="input"
                placeholder="Location (e.g., Library Entrance)"
                value={newBinLocation}
                onChange={(e) => setNewBinLocation(e.target.value)}
              />
              <input
                className="input"
                placeholder="Department"
                value={newBinDepartment}
                onChange={(e) => setNewBinDepartment(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  className="input"
                  value={newBinZone}
                  onChange={(e) => setNewBinZone(e.target.value)}
                >
                  <option>Zone A</option><option>Zone B</option><option>Zone C</option><option>Zone D</option>
                </select>
                <select
                  className="input"
                  value={newBinType}
                  onChange={(e) => setNewBinType(e.target.value as typeof newBinType)}
                >
                  <option value="general">General</option>
                  <option value="recyclable">Recyclable</option>
                  <option value="organic">Organic</option>
                  <option value="hazardous">Hazardous</option>
                </select>
              </div>

              {/* Map Picker */}
              <div>
                <label className="block text-xs font-semibold mb-2 flex items-center gap-1" style={{ color: "var(--text-secondary)" }}>
                  <MapPin size={12} /> Select Location on Map
                </label>
                <BinMapPicker
                  existingBins={bins}
                  selectedLocation={newBinCoords}
                  onLocationSelect={(lat, lng) => setNewBinCoords({ lat, lng })}
                  height="220px"
                />
              </div>

              <button
                className="btn-primary w-full justify-center"
                onClick={handleCreateBin}
                disabled={!newBinName || !newBinLocation || !newBinCoords}
                style={{ opacity: !newBinName || !newBinLocation || !newBinCoords ? 0.5 : 1 }}
              >
                <Plus size={16} /> Create Bin
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
