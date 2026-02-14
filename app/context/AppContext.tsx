"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { bins as initialBins, type Bin } from "../lib/data";
import { useAuth } from "./AuthContext";

// ─── User Profile ────────────────────────────────────────────
export interface UserProfile {
  name: string;
  avatar: string;
  ecoPoints: number;
  rank: string;
  reportsSubmitted: number;
  binsCollected: number;
}

// ─── Overflow Report ─────────────────────────────────────────
export interface OverflowReport {
  id: string;
  binId: number;
  binName: string;
  location: string;
  reportedAt: string;
  photoUrl?: string;
  notes: string;
  pointsEarned: number;
  fillLevel?: number;
}

// ─── Notification (auto-derived from bin state) ──────────────
export interface Notification {
  id: string;
  type: "overflow" | "user_report" | "admin";
  binId: number;
  binName: string;
  location: string;
  fillLevel: number;
  timestamp: string;
  reportedBy?: string;
  photoUrl?: string;
  title?: string;
  message?: string;
  priority?: "info" | "warning" | "critical";
}

// ─── Admin Notification ──────────────────────────────────────
export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  priority: "info" | "warning" | "critical";
  createdAt: string;
}

// ─── Context Type ────────────────────────────────────────────
interface AppContextType {
  bins: Bin[];
  user: UserProfile;
  reports: OverflowReport[];
  notifications: Notification[];
  adminNotifications: AdminNotification[];
  showRewardAnimation: boolean;
  submitReport: (binId: number, notes: string, photoUrl?: string) => void;
  collectBin: (binId: number) => void;
  validateCleanup: (binId: number, photoUrl: string) => void;
  addBin: (bin: Omit<Bin, "id" | "fillLevel" | "status" | "lastCleaned" | "lastUpdated">) => void;
  createNotification: (title: string, message: string, priority: "info" | "warning" | "critical") => void;
  dismissReward: () => void;
}

function getRank(points: number): string {
  if (points >= 500) return "Eco Legend";
  if (points >= 300) return "Green Champion";
  if (points >= 150) return "Waste Warrior";
  if (points >= 50) return "Eco Cadet";
  return "Rookie";
}

function computeStatus(fillLevel: number): "normal" | "warning" | "critical" | "overflow" {
  if (fillLevel >= 95) return "overflow";
  if (fillLevel >= 80) return "critical";
  if (fillLevel >= 50) return "warning";
  return "normal";
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const { authUser, role } = useAuth();
  const [bins, setBins] = useState<Bin[]>(initialBins);
  const [user, setUser] = useState<UserProfile>({
    name: "Campus User",
    avatar: "CU",
    ecoPoints: 40,
    rank: "Rookie",
    reportsSubmitted: 2,
    binsCollected: 5,
  });

  // Sync user profile with auth
  useEffect(() => {
    if (authUser) {
      setUser((prev) => ({
        ...prev,
        name: authUser.name,
        avatar: authUser.avatar,
      }));
    }
  }, [authUser]);

  const [reports, setReports] = useState<OverflowReport[]>([]);
  const [adminNotifications, setAdminNotifications] = useState<AdminNotification[]>([]);
  const [showRewardAnimation, setShowRewardAnimation] = useState(false);

  // ── Derive notifications from bins ≥80% + user reports + admin notifications ──
  const notifications: Notification[] = React.useMemo(() => {
    const binNotifs: Notification[] = bins
      .filter((b) => b.fillLevel >= 80)
      .map((b) => ({
        id: `BIN-NOTIF-${b.id}`,
        type: "overflow" as const,
        binId: b.id,
        binName: b.name,
        location: b.location,
        fillLevel: b.fillLevel,
        timestamp: b.lastUpdated,
      }));

    const reportNotifs: Notification[] = reports
      .filter((r) => (r.fillLevel ?? 85) >= 80)
      .map((r) => ({
        id: `RPT-NOTIF-${r.id}`,
        type: "user_report" as const,
        binId: r.binId,
        binName: r.binName,
        location: r.location,
        fillLevel: r.fillLevel ?? 85,
        timestamp: r.reportedAt,
        reportedBy: "User",
        photoUrl: r.photoUrl,
      }));

    const adminNotifs: Notification[] = adminNotifications.map((an) => ({
      id: `ADMIN-NOTIF-${an.id}`,
      type: "admin" as const,
      binId: 0,
      binName: an.title,
      location: "",
      fillLevel: 0,
      timestamp: an.createdAt,
      title: an.title,
      message: an.message,
      priority: an.priority,
    }));

    return [...binNotifs, ...reportNotifs, ...adminNotifs].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [bins, reports, adminNotifications]);

  // ── Real-time simulation: randomly change fill levels every 5s ──
  useEffect(() => {
    const interval = setInterval(() => {
      setBins((prev) =>
        prev.map((bin) => {
          const delta = Math.random() > 0.3
            ? Math.floor(Math.random() * 4) + 1
            : -(Math.floor(Math.random() * 2) + 1);
          const newFill = Math.max(0, Math.min(100, bin.fillLevel + delta));
          return {
            ...bin,
            fillLevel: newFill,
            status: computeStatus(newFill),
            lastUpdated: new Date().toISOString(),
          };
        })
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // ── Submit overflow report — awards eco points (NOT for admin) ──
  const submitReport = useCallback((binId: number, notes: string, photoUrl?: string) => {
    const bin = bins.find((b) => b.id === binId);
    if (!bin) return;

    const isAdmin = role === "admin";
    const pointsEarned = isAdmin ? 0 : 10;
    const report: OverflowReport = {
      id: `RPT-${Date.now()}`,
      binId,
      binName: bin.name,
      location: bin.location,
      reportedAt: new Date().toISOString(),
      photoUrl,
      notes,
      pointsEarned,
      fillLevel: bin.fillLevel,
    };

    setReports((prev) => [report, ...prev]);

    if (!isAdmin) {
      setUser((prev) => {
        const newPoints = prev.ecoPoints + pointsEarned;
        return {
          ...prev,
          ecoPoints: newPoints,
          rank: getRank(newPoints),
          reportsSubmitted: prev.reportsSubmitted + 1,
        };
      });
      setShowRewardAnimation(true);
    } else {
      setUser((prev) => ({
        ...prev,
        reportsSubmitted: prev.reportsSubmitted + 1,
      }));
    }
  }, [bins, role]);

  // ── Collect bin (driver marks as emptied) ──
  const collectBin = useCallback((binId: number) => {
    setBins((prev) =>
      prev.map((bin) =>
        bin.id === binId
          ? { ...bin, fillLevel: 0, status: "normal" as const, lastCleaned: new Date().toISOString() }
          : bin
      )
    );
    setUser((prev) => {
      const newPoints = prev.ecoPoints + 5;
      return {
        ...prev,
        ecoPoints: newPoints,
        rank: getRank(newPoints),
        binsCollected: prev.binsCollected + 1,
      };
    });
  }, []);

  // ── Validate cleanup (janitor uploads proof → bin resets, earns points) ──
  const validateCleanup = useCallback((binId: number, _photoUrl: string) => {
    setBins((prev) =>
      prev.map((bin) =>
        bin.id === binId
          ? { ...bin, fillLevel: 0, status: "normal" as const, lastCleaned: new Date().toISOString() }
          : bin
      )
    );
    setUser((prev) => {
      const newPoints = prev.ecoPoints + 15;
      return {
        ...prev,
        ecoPoints: newPoints,
        rank: getRank(newPoints),
        binsCollected: prev.binsCollected + 1,
      };
    });
    setShowRewardAnimation(true);
  }, []);

  // ── Add new bin (admin) ──
  const addBin = useCallback((binData: Omit<Bin, "id" | "fillLevel" | "status" | "lastCleaned" | "lastUpdated">) => {
    const newBin: Bin = {
      ...binData,
      id: Date.now(),
      fillLevel: 0,
      status: "normal",
      lastCleaned: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    };
    setBins((prev) => [...prev, newBin]);
  }, []);

  // ── Create notification (admin) ──
  const createNotification = useCallback((title: string, message: string, priority: "info" | "warning" | "critical") => {
    const notif: AdminNotification = {
      id: `AN-${Date.now()}`,
      title,
      message,
      priority,
      createdAt: new Date().toISOString(),
    };
    setAdminNotifications((prev) => [notif, ...prev]);
  }, []);

  const dismissReward = useCallback(() => setShowRewardAnimation(false), []);

  return (
    <AppContext.Provider value={{
      bins, user, reports, notifications, adminNotifications, showRewardAnimation,
      submitReport, collectBin, validateCleanup, addBin, createNotification, dismissReward,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
