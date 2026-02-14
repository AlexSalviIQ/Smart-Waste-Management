"use client";

import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import Link from "next/link";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Clock,
  AlertTriangle,
  Leaf,
  Zap,
  BrainCircuit,
  Target,
  Minus,
  MapPin,
  Navigation,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { departmentAnalytics, responseTimeData, fillHistory, predictions, getStatusColor, getTimeUntil } from "../lib/data";
import { useApp } from "../context/AppContext";

// Peak waste generation times data
const peakTimesData = [
  { time: "6 AM", canteen: 5, library: 3, hostel: 8, sports: 2 },
  { time: "7 AM", canteen: 12, library: 5, hostel: 15, sports: 3 },
  { time: "8 AM", canteen: 35, library: 10, hostel: 20, sports: 5 },
  { time: "9 AM", canteen: 25, library: 18, hostel: 12, sports: 8 },
  { time: "10 AM", canteen: 15, library: 25, hostel: 8, sports: 12 },
  { time: "11 AM", canteen: 20, library: 22, hostel: 10, sports: 15 },
  { time: "12 PM", canteen: 45, library: 15, hostel: 12, sports: 10 },
  { time: "1 PM", canteen: 90, library: 12, hostel: 18, sports: 8 },
  { time: "2 PM", canteen: 60, library: 20, hostel: 15, sports: 6 },
  { time: "3 PM", canteen: 30, library: 28, hostel: 10, sports: 18 },
  { time: "4 PM", canteen: 20, library: 30, hostel: 8, sports: 25 },
  { time: "5 PM", canteen: 40, library: 18, hostel: 22, sports: 20 },
  { time: "6 PM", canteen: 55, library: 10, hostel: 30, sports: 15 },
  { time: "7 PM", canteen: 70, library: 8, hostel: 35, sports: 10 },
  { time: "8 PM", canteen: 50, library: 5, hostel: 25, sports: 5 },
  { time: "9 PM", canteen: 25, library: 3, hostel: 18, sports: 3 },
];

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

const customTooltipStyle = {
  backgroundColor: "#1a2234",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "12px",
  padding: "12px",
  color: "#e2e8f0",
  fontSize: "12px",
};

export default function AnalyticsPage() {
  const { bins } = useApp();
  const { role } = useAuth();
  const [activeTab, setActiveTab] = useState<"analytics" | "predictions">("analytics");
  const [dateRange, setDateRange] = useState("7d");

  // ─── Admin-only access gate ───
  if (role !== "admin") {
    return (
      <div className="animate-fadeInUp flex items-center justify-center" style={{ minHeight: "60vh" }}>
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: "rgba(239,68,68,0.1)" }}>
            <BarChart3 size={28} style={{ color: "#ef4444" }} />
          </div>
          <h2 className="text-lg font-bold mb-2" style={{ color: "var(--text-primary)" }}>Admin Access Only</h2>
          <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>Analytics & predictions are restricted to administrators.</p>
          <Link href="/" className="btn-primary">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  // ─── Analytics data ───
  const totalWaste = departmentAnalytics.reduce((a, d) => a + d.totalWaste, 0);
  const avgFill = Math.round(bins.reduce((a, b) => a + b.fillLevel, 0) / bins.length);
  const criticalCount = bins.filter((b) => b.fillLevel > 80).length;

  const wasteComposition = [
    { name: "General", value: departmentAnalytics.reduce((a, d) => a + d.general, 0), color: "#3b82f6" },
    { name: "Organic", value: departmentAnalytics.reduce((a, d) => a + d.organic, 0), color: "#10b981" },
    { name: "Recyclable", value: departmentAnalytics.reduce((a, d) => a + d.recyclable, 0), color: "#f59e0b" },
    { name: "Hazardous", value: departmentAnalytics.reduce((a, d) => a + d.hazardous, 0), color: "#ef4444" },
  ];

  const zones = [...new Set(bins.map((b) => b.zone))];
  const zoneData = zones.map((zone) => {
    const zoneBins = bins.filter((b) => b.zone === zone);
    const avgZoneFill = Math.round(zoneBins.reduce((a, b) => a + b.fillLevel, 0) / zoneBins.length);
    return { zone, avgFill: avgZoneFill, binCount: zoneBins.length };
  });

  // ─── Predictions data ───
  const livePredictions = predictions.map((p) => {
    const liveBin = bins.find((b) => b.id === p.binId);
    return { ...p, currentFill: liveBin?.fillLevel ?? p.currentFill };
  }).sort((a, b) => b.currentFill - a.currentFill);

  const atRisk = livePredictions.filter((p) => p.currentFill > 70).length;
  const nearest = livePredictions[0];

  const trendIcon = (trend: string) => {
    if (trend === "rising") return <TrendingUp size={14} style={{ color: "#ef4444" }} />;
    if (trend === "declining") return <TrendingDown size={14} style={{ color: "#10b981" }} />;
    return <Minus size={14} style={{ color: "#f59e0b" }} />;
  };

  const analyticsStats = [
    { label: "Total Waste", value: `${totalWaste}kg`, icon: Leaf, color: "#10b981" },
    { label: "Avg Response", value: "35m", icon: Clock, color: "#3b82f6" },
    { label: "Avg Fill (Live)", value: `${avgFill}%`, icon: BarChart3, color: "#f59e0b" },
    { label: "Active Alerts", value: criticalCount, icon: AlertTriangle, color: "#ef4444" },
  ];

  const predictionStats = [
    { label: "Bins at Risk", value: atRisk, icon: AlertTriangle, color: "#ef4444" },
    { label: "Nearest Overflow", value: nearest ? getTimeUntil(nearest.predictedOverflowTime) : "N/A", icon: Clock, color: "#f59e0b" },
    { label: "Route Optimized", value: `${atRisk} stops`, icon: Navigation, color: "#10b981" },
    { label: "Est. Time Saved", value: "35min", icon: Zap, color: "#8b5cf6" },
  ];

  return (
    <div className="animate-fadeInUp">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Analytics & Insights</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            Campus waste data trends, performance metrics & predictions
          </p>
        </div>
        {activeTab === "analytics" && (
          <div className="flex flex-wrap gap-2">
            {["24h", "7d", "30d", "90d"].map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{
                  background: dateRange === range ? "var(--accent-glow)" : "var(--bg-card)",
                  color: dateRange === range ? "#10b981" : "var(--text-muted)",
                  border: `1px solid ${dateRange === range ? "rgba(16,185,129,0.3)" : "var(--border-color)"}`,
                }}
              >
                {range}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tab Switcher */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setActiveTab("analytics")}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
          style={{
            background: activeTab === "analytics" ? "var(--accent-glow)" : "var(--bg-card)",
            color: activeTab === "analytics" ? "#10b981" : "var(--text-muted)",
            border: `1px solid ${activeTab === "analytics" ? "rgba(16,185,129,0.3)" : "var(--border-color)"}`,
          }}
        >
          <BarChart3 size={16} /> Analytics
        </button>
        <button
          onClick={() => setActiveTab("predictions")}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
          style={{
            background: activeTab === "predictions" ? "rgba(139,92,246,0.15)" : "var(--bg-card)",
            color: activeTab === "predictions" ? "#8b5cf6" : "var(--text-muted)",
            border: `1px solid ${activeTab === "predictions" ? "rgba(139,92,246,0.3)" : "var(--border-color)"}`,
          }}
        >
          <BrainCircuit size={16} /> Predictions
        </button>
      </div>

      {/* ═══ ANALYTICS TAB ═══ */}
      {activeTab === "analytics" && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {analyticsStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="stat-card">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${stat.color}15`, color: stat.color }}>
                      <Icon size={20} />
                    </div>
                  </div>
                  <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{stat.value}</p>
                  <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{stat.label}</p>
                </div>
              );
            })}
          </div>

          {/* Peak Waste Generation Times */}
          <div className="card mb-6" style={{
            border: "1px solid rgba(16,185,129,0.2)",
            background: "linear-gradient(135deg, rgba(16,185,129,0.05), rgba(6,182,212,0.03))",
          }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                  <Zap size={18} style={{ color: "#f59e0b" }} />
                  Peak Waste Generation Times
                </h3>
                <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                  Canteen bin fills fastest at <span className="font-bold" style={{ color: "#ef4444" }}>1:00 PM</span> (lunch rush)
                </p>
              </div>
              <span className="badge badge-warning text-[10px]">Peak: 1 PM</span>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={peakTimesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} interval={1} />
                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} axisLine={false} unit="%" />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="canteen" name="Canteen" stroke="#ef4444" fill="rgba(239,68,68,0.15)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="hostel" name="Hostel" stroke="#3b82f6" fill="rgba(59,130,246,0.1)" strokeWidth={2} />
                <Area type="monotone" dataKey="library" name="Library" stroke="#10b981" fill="rgba(16,185,129,0.1)" strokeWidth={2} />
                <Area type="monotone" dataKey="sports" name="Sports" stroke="#f59e0b" fill="rgba(245,158,11,0.1)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Department-wise Waste */}
            <div className="card">
              <h3 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                <BarChart3 size={18} style={{ color: "#3b82f6" }} />
                Department-wise Waste
              </h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={departmentAnalytics} barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="department" tick={{ fill: "#64748b", fontSize: 9 }} tickLine={false} interval={0} angle={-20} textAnchor="end" height={50} />
                  <YAxis tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={customTooltipStyle} />
                  <Bar dataKey="organic" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} name="Organic" />
                  <Bar dataKey="recyclable" stackId="a" fill="#f59e0b" name="Recyclable" />
                  <Bar dataKey="general" stackId="a" fill="#3b82f6" name="General" />
                  <Bar dataKey="hazardous" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} name="Hazardous" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Waste Composition */}
            <div className="card">
              <h3 className="text-base font-semibold mb-4" style={{ color: "var(--text-primary)" }}>
                Waste Composition
              </h3>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={wasteComposition}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {wasteComposition.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={customTooltipStyle} formatter={(value) => [`${value}kg`, ""]} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Response Time Trend */}
            <div className="card">
              <h3 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                <Clock size={18} style={{ color: "#10b981" }} />
                Response Time Trend
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={responseTimeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} />
                  <YAxis tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} axisLine={false} unit="m" />
                  <Tooltip contentStyle={customTooltipStyle} />
                  <Area type="monotone" dataKey="avgResponseMin" name="Avg Response" stroke="#10b981" fill="rgba(16,185,129,0.1)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* SLA Compliance */}
            <div className="card">
              <h3 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                <TrendingUp size={18} style={{ color: "#3b82f6" }} />
                SLA Compliance & Tasks
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={responseTimeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} />
                  <YAxis tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={customTooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="slaCompliance" name="SLA %" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="tasksCompleted" name="Tasks" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Zone-wise Fill Level */}
          <div className="card">
            <h3 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
              Zone-wise Fill Levels
              <span className="text-xs font-normal px-2 py-0.5 rounded-full" style={{ background: "rgba(16,185,129,0.1)", color: "#10b981" }}>Live</span>
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {zoneData.map((zone) => {
                const color = zone.avgFill > 80 ? "#ef4444" : zone.avgFill > 50 ? "#f59e0b" : "#10b981";
                return (
                  <div key={zone.zone} className="p-4 rounded-xl text-center" style={{ background: `${color}10`, border: `1px solid ${color}20` }}>
                    <p className="text-xs font-medium mb-2" style={{ color: "var(--text-muted)" }}>{zone.zone}</p>
                    <p className="text-3xl font-bold mb-1" style={{ color }}>{zone.avgFill}%</p>
                    <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>{zone.binCount} bins</p>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* ═══ PREDICTIONS TAB ═══ */}
      {activeTab === "predictions" && (
        <>
          {/* Model accuracy badge */}
          <div className="flex items-center gap-4 mb-6">
            <div className="px-4 py-2 rounded-xl" style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)" }}>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Model Accuracy</p>
              <p className="text-xl font-bold" style={{ color: "#8b5cf6" }}>94.2%</p>
            </div>
          </div>

          {/* Prediction Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {predictionStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="stat-card">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${stat.color}15`, color: stat.color }}>
                    <Icon size={20} />
                  </div>
                  <p className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>{stat.value}</p>
                  <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{stat.label}</p>
                </div>
              );
            })}
          </div>

          {/* Fill Trend Chart */}
          <div className="card mb-6">
            <h3 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
              <TrendingUp size={18} style={{ color: "#8b5cf6" }} />
              Sample Fill Level Trend (Canteen Bin)
            </h3>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={fillHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} />
                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} axisLine={false} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={customTooltipStyle} />
                <Area type="monotone" dataKey="fill" stroke="#8b5cf6" fill="rgba(139,92,246,0.15)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Overflow Predictions */}
          <div className="card mb-6">
            <h3 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
              <Target size={18} style={{ color: "#ef4444" }} />
              Overflow Predictions
              <span className="text-xs font-normal px-2 py-0.5 rounded-full" style={{ background: "rgba(16,185,129,0.1)", color: "#10b981" }}>Live data</span>
            </h3>
            <div className="space-y-3">
              {livePredictions.map((pred, i) => {
                const urgencyColor = pred.currentFill > 85 ? "#ef4444" : pred.currentFill > 65 ? "#f59e0b" : "#10b981";
                return (
                  <div key={pred.binId} className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 sm:p-4 rounded-xl transition-all" style={{ background: "var(--bg-input)", borderLeft: `3px solid ${urgencyColor}` }}>
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: `${urgencyColor}20`, color: urgencyColor }}>
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>{pred.binName}</span>
                          {trendIcon(pred.trend)}
                        </div>
                        <div className="flex items-center gap-2 text-xs mt-0.5 flex-wrap" style={{ color: "var(--text-muted)" }}>
                          <span className="flex items-center gap-1"><MapPin size={10} /> {pred.location}</span>
                          <span>Rate: {pred.dailyFillRate}%/hr</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-left sm:text-right flex-shrink-0 flex sm:block items-center gap-3">
                      <div className="flex items-center gap-2 sm:mb-1">
                        <span className="text-xs" style={{ color: "var(--text-muted)" }}>Fill</span>
                        <span className="text-sm font-bold" style={{ color: urgencyColor }}>{pred.currentFill}%</span>
                      </div>
                      <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                        Overflow in {getTimeUntil(pred.predictedOverflowTime)}
                      </p>
                      <p className="text-[10px]" style={{ color: "#10b981" }}>
                        Conf: {pred.confidence}%
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Optimized Route */}
          <div className="card">
            <h3 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
              <Navigation size={18} style={{ color: "#10b981" }} />
              AI-Optimized Cleaning Route
            </h3>
            <div className="space-y-3">
              {livePredictions.slice(0, 5).map((pred, i) => (
                <div key={pred.binId} className="flex items-center gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: "linear-gradient(135deg, #10b981, #06b6d4)", color: "white" }}>
                      {i + 1}
                    </div>
                    {i < 4 && <div className="w-0.5 h-6 mt-1" style={{ background: "var(--border-color)" }} />}
                  </div>
                  <div className="flex-1 p-3 rounded-xl" style={{ background: "var(--bg-input)" }}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>{pred.binName}</p>
                        <p className="text-xs" style={{ color: "var(--text-muted)" }}>{pred.location}</p>
                      </div>
                      <span className="text-xs font-bold" style={{ color: getStatusColor(pred.currentFill > 80 ? "critical" : pred.currentFill > 50 ? "warning" : "normal") }}>
                        {pred.currentFill}%
                      </span>
                    </div>
                  </div>
                  {i < 4 && <span className="text-[10px] flex-shrink-0 hidden sm:block" style={{ color: "var(--text-muted)" }}>~{3 + i * 2}min</span>}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
