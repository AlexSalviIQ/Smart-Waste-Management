"use client";

import dynamic from "next/dynamic";
import {
  Trash2,
  AlertTriangle,
  BarChart3,
  ClipboardList,
  Camera,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Activity,
  MapPin,
  Bell,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { useApp } from "./context/AppContext";
import { useAuth } from "./context/AuthContext";
import { getStatusColor } from "./lib/data";

const BinMap = dynamic(() => import("./components/BinMap"), { ssr: false });

export default function Dashboard() {
  const { bins } = useApp();
  const { role } = useAuth();

  const totalBins = bins.length;
  const criticalBins = bins.filter((b) => b.status === "critical" || b.status === "overflow").length;
  const avgFill = Math.round(bins.reduce((acc, b) => acc + b.fillLevel, 0) / totalBins);
  const normalBins = bins.filter((b) => b.status === "normal").length;

  const stats = [
    { label: "Total Bins", value: totalBins, icon: Trash2, color: "#10b981", trend: `${normalBins} OK`, trendUp: true },
    { label: "Critical Alerts", value: criticalBins, icon: AlertTriangle, color: "#ef4444", trend: criticalBins > 0 ? `${criticalBins} active` : "None", trendUp: false },
    { label: "Avg Fill Level", value: `${avgFill}%`, icon: BarChart3, color: "#3b82f6", trend: "Live", trendUp: avgFill < 60 },
    { label: "Pending", value: criticalBins, icon: ClipboardList, color: "#f59e0b", trend: `${criticalBins} urgent`, trendUp: false },
  ];

  return (
    <div className="animate-fadeInUp">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            Dashboard
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            Real-time campus waste monitoring • <span style={{ color: "#10b981" }}>● Live</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {role === "admin" && (
            <Link href="/registry" className="btn-primary">
              <Plus size={16} /> <span className="hidden sm:inline">Create</span> Bin
            </Link>
          )}
          {role === "user" && (
            <Link href="/detection" className="btn-primary">
              <Camera size={16} /> <span className="hidden sm:inline">Report</span> Overflow
            </Link>
          )}
          {role === "janitor" && (
            <Link href="/notifications" className="btn-primary">
              <Bell size={16} /> View Alerts
            </Link>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="stat-card">
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${stat.color}15`, color: stat.color }}
                >
                  <Icon size={20} />
                </div>
                <div className="flex items-center gap-1 text-xs font-medium" style={{ color: stat.trendUp ? "#10b981" : "#f59e0b" }}>
                  {stat.trendUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {stat.trend}
                </div>
              </div>
              <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{stat.value}</p>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Campus Map */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
          <MapPin size={20} style={{ color: "#10b981" }} />
          Campus Bin Map
          <span className="text-xs font-normal px-2 py-0.5 rounded-full" style={{ background: "rgba(16,185,129,0.1)", color: "#10b981" }}>
            Live
          </span>
        </h2>
        <BinMap bins={bins} height="450px" />
      </div>

      {/* Bin Grid — with enhanced hover cards */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
            <Activity size={20} style={{ color: "#10b981" }} />
            Live Bin Status
            <span className="relative flex h-2.5 w-2.5 ml-1">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </h2>
          <Link href="/registry" className="text-xs font-medium flex items-center gap-1" style={{ color: "#10b981" }}>
            View All <ArrowUpRight size={12} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {bins.map((bin) => (
            <div key={bin.id} className="bin-card">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-sm bin-card-header transition-colors" style={{ color: "var(--text-primary)" }}>
                    {bin.name}
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                    {bin.location}
                  </p>
                </div>
                <span className={`badge badge-${bin.status}`}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: getStatusColor(bin.status) }}></span>
                  {bin.status}
                </span>
              </div>

              <div className="mb-2">
                <div className="flex justify-between text-xs mb-1">
                  <span style={{ color: "var(--text-muted)" }}>Fill Level</span>
                  <span className="font-bold" style={{ color: getStatusColor(bin.status) }}>{bin.fillLevel}%</span>
                </div>
                <div className="fill-gauge" style={{ height: 12 }}>
                  <div
                    className="fill-gauge-bar"
                    style={{
                      width: `${bin.fillLevel}%`,
                      height: "100%",
                      background:
                        bin.fillLevel > 80
                          ? "linear-gradient(90deg, #ef4444, #dc2626)"
                          : bin.fillLevel > 50
                          ? "linear-gradient(90deg, #f59e0b, #d97706)"
                          : "linear-gradient(90deg, #10b981, #059669)",
                      transition: "width 0.8s ease, background 0.5s ease",
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs" style={{ color: "var(--text-muted)" }}>
                <span>{bin.capacity}L • {bin.type}</span>
                <span>{bin.department}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}