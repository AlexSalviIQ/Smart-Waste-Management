"use client";

import {
  User,
  Award,
  Star,
  CheckCircle2,
  Trophy,
  Target,
  TrendingUp,
  Sparkles,
  Trash2,
  AlertTriangle,
  LogOut,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { getRoleLabel, getRoleColor } from "../lib/auth";

export default function ProfilePage() {
  const { user, reports } = useApp();
  const { authUser, role, logout } = useAuth();

  // Rank progression
  const rankTiers = [
    { name: "Rookie", minPoints: 0, color: "#6b7280" },
    { name: "Eco Cadet", minPoints: 50, color: "#3b82f6" },
    { name: "Waste Warrior", minPoints: 150, color: "#f59e0b" },
    { name: "Green Champion", minPoints: 300, color: "#10b981" },
    { name: "Eco Legend", minPoints: 500, color: "#8b5cf6" },
  ];
  const currentRankIndex = rankTiers.findIndex((r) => r.name === user.rank);
  const nextRank = rankTiers[currentRankIndex + 1];
  const progressToNext = nextRank
    ? ((user.ecoPoints - rankTiers[currentRankIndex].minPoints) / (nextRank.minPoints - rankTiers[currentRankIndex].minPoints)) * 100
    : 100;

  const showEcoPoints = role !== "admin";

  return (
    <div className="animate-fadeInUp">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
          <User size={24} style={{ color: "#10b981" }} />
          Profile
        </h1>
        <button
          onClick={logout}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all hover:bg-red-500/10"
          style={{ color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)" }}
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>

      <div className="space-y-6">
        {/* Profile Card */}
        <div className="card" style={{
          background: "linear-gradient(135deg, rgba(16,185,129,0.08), rgba(6,182,212,0.05))",
          border: "1px solid rgba(16,185,129,0.15)",
        }}>
          <div className="flex items-center gap-5 mb-6">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold"
              style={{ background: `linear-gradient(135deg, ${getRoleColor(role || "user")}, ${getRoleColor(role || "user")}cc)`, color: "white", boxShadow: `0 8px 24px ${getRoleColor(role || "user")}40` }}
            >
              {user.avatar}
            </div>
            <div>
              <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>{user.name}</h2>
              {authUser && (
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{authUser.email}</p>
              )}
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                  style={{ background: `${getRoleColor(role || "user")}20`, color: getRoleColor(role || "user") }}>
                  {getRoleLabel(role || "user")}
                </span>
                {showEcoPoints && (
                  <div className="flex items-center gap-1">
                    <Trophy size={12} style={{ color: rankTiers[currentRankIndex]?.color }} />
                    <span className="text-xs font-semibold" style={{ color: rankTiers[currentRankIndex]?.color }}>
                      {user.rank}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Eco Points — hidden for admin */}
          {showEcoPoints && (
            <div className="p-5 rounded-xl mb-4" style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)" }}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Sparkles size={18} style={{ color: "#f59e0b" }} />
                  <span className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>Eco Points</span>
                </div>
                <span className="text-2xl font-bold" style={{ color: "#f59e0b" }}>{user.ecoPoints}</span>
              </div>

              {nextRank && (
                <div>
                  <div className="flex justify-between text-xs mb-1" style={{ color: "var(--text-muted)" }}>
                    <span>{user.rank}</span>
                    <span>{nextRank.name} ({nextRank.minPoints} pts)</span>
                  </div>
                  <div className="fill-gauge" style={{ height: 8 }}>
                    <div
                      className="fill-gauge-bar"
                      style={{
                        width: `${Math.min(progressToNext, 100)}%`,
                        background: "linear-gradient(90deg, #f59e0b, #10b981)",
                        height: "100%",
                      }}
                    />
                  </div>
                  <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                    {nextRank.minPoints - user.ecoPoints} points to next rank
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Stats Grid */}
          <div className={`grid ${showEcoPoints ? "grid-cols-3" : "grid-cols-2"} gap-3`}>
            {[
              { label: "Reports", value: user.reportsSubmitted, icon: AlertTriangle, color: "#f59e0b", show: true },
              { label: "Bins Collected", value: user.binsCollected, icon: Trash2, color: "#10b981", show: true },
              { label: "Rank", value: `#${Math.max(1, 5 - currentRankIndex)}`, icon: Award, color: "#6366f1", show: showEcoPoints },
            ].filter((s) => s.show).map((stat) => (
              <div key={stat.label} className="text-center p-3 rounded-xl" style={{ background: "var(--bg-card)" }}>
                <stat.icon size={18} className="mx-auto mb-2" style={{ color: stat.color }} />
                <p className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>{stat.value}</p>
                <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Rank Tiers — hidden for admin */}
        {showEcoPoints && (
          <div className="card">
            <h3 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
              <Star size={18} style={{ color: "#f59e0b" }} />
              Rank Progression
            </h3>
            <div className="space-y-3">
              {rankTiers.map((tier) => {
                const unlocked = user.ecoPoints >= tier.minPoints;
                return (
                  <div
                    key={tier.name}
                    className="flex items-center gap-3 p-3 rounded-xl transition-all"
                    style={{
                      background: user.rank === tier.name ? `${tier.color}10` : "var(--bg-input)",
                      border: user.rank === tier.name ? `1px solid ${tier.color}30` : "1px solid transparent",
                      opacity: unlocked ? 1 : 0.5,
                    }}
                  >
                    <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: `${tier.color}20`, color: tier.color }}>
                      {unlocked ? <CheckCircle2 size={16} /> : <Target size={16} />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium" style={{ color: unlocked ? "var(--text-primary)" : "var(--text-muted)" }}>
                        {tier.name}
                      </p>
                      <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>{tier.minPoints}+ points</p>
                    </div>
                    {user.rank === tier.name && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: `${tier.color}20`, color: tier.color }}>
                        CURRENT
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recent Reports */}
        {reports.length > 0 && (
          <div className="card">
            <h3 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
              <TrendingUp size={18} style={{ color: "#10b981" }} />
              Your Recent Reports
            </h3>
            <div className="space-y-2">
              {reports.slice(0, 5).map((report) => (
                <div key={report.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "var(--bg-input)" }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "rgba(245,158,11,0.15)" }}>
                    <AlertTriangle size={14} style={{ color: "#f59e0b" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                      {report.binName} — {report.location}
                    </p>
                    <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {new Date(report.reportedAt).toLocaleString()}
                    </p>
                  </div>
                  {showEcoPoints && (
                    <span className="text-xs font-bold" style={{ color: "#10b981" }}>+{report.pointsEarned}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
