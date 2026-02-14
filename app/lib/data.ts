// ─── Types ───────────────────────────────────────────────────────
export interface Bin {
  id: number;
  name: string;
  location: string;
  department: string;
  zone: string;
  lat: number;
  lng: number;
  capacity: number; // liters
  fillLevel: number; // 0-100
  status: "normal" | "warning" | "critical" | "overflow";
  lastCleaned: string;
  lastUpdated: string;
  type: "general" | "recyclable" | "organic" | "hazardous";
}

export interface CleaningTask {
  id: string;
  binId: number;
  binName: string;
  location: string;
  assignedTo: string;
  status: "pending" | "in-progress" | "completed" | "overdue";
  priority: "low" | "medium" | "high" | "critical";
  dispatchedAt: string;
  completedAt?: string;
  slaDeadline: string;
  evidencePhoto?: string;
  notes?: string;
}

export interface ScanRecord {
  id: string;
  binId: number;
  binName: string;
  timestamp: string;
  fillPercentage: number;
  locationVerified: boolean;
  photoUrl: string;
  detectedWasteType: string;
  confidence: number;
}

export interface DepartmentAnalytics {
  department: string;
  totalWaste: number; // kg
  recyclable: number;
  organic: number;
  general: number;
  hazardous: number;
}

export interface ResponseTimeData {
  date: string;
  avgResponseMin: number;
  tasksCompleted: number;
  slaCompliance: number; // percentage
}

export interface PredictionData {
  binId: number;
  binName: string;
  location: string;
  currentFill: number;
  predictedOverflowTime: string;
  confidence: number;
  suggestedCleanTime: string;
  trend: "rising" | "stable" | "declining";
  dailyFillRate: number; // percentage per hour
}

export interface FillHistoryPoint {
  time: string;
  fill: number;
}

export interface Activity {
  id: string;
  type: "alert" | "task" | "scan" | "clean";
  message: string;
  timestamp: string;
  icon: string;
}

// ─── Mock Data ───────────────────────────────────────────────────

export const bins: Bin[] = [
  { id: 101, name: "BIN-101", location: "Library Entrance", department: "Central Library", zone: "Zone A", lat: 19.02250, lng: 72.85550, capacity: 120, fillLevel: 45, status: "normal", lastCleaned: "2026-02-14T06:30:00", lastUpdated: "2026-02-14T11:00:00", type: "general" },
  { id: 102, name: "BIN-102", location: "Cafeteria Main", department: "Food Court", zone: "Zone B", lat: 19.02180, lng: 72.85480, capacity: 200, fillLevel: 89, status: "critical", lastCleaned: "2026-02-13T18:00:00", lastUpdated: "2026-02-14T10:55:00", type: "organic" },
  { id: 103, name: "BIN-103", location: "Main Gate", department: "Administration", zone: "Zone A", lat: 19.02050, lng: 72.85530, capacity: 150, fillLevel: 12, status: "normal", lastCleaned: "2026-02-14T08:00:00", lastUpdated: "2026-02-14T10:50:00", type: "general" },
  { id: 104, name: "BIN-104", location: "CS Department", department: "Computer Science", zone: "Zone C", lat: 19.02300, lng: 72.85620, capacity: 100, fillLevel: 67, status: "warning", lastCleaned: "2026-02-14T05:00:00", lastUpdated: "2026-02-14T10:45:00", type: "recyclable" },
  { id: 105, name: "BIN-105", location: "Hostel Block A", department: "Hostels", zone: "Zone D", lat: 19.02400, lng: 72.85700, capacity: 250, fillLevel: 93, status: "overflow", lastCleaned: "2026-02-13T12:00:00", lastUpdated: "2026-02-14T10:40:00", type: "general" },
  { id: 106, name: "BIN-106", location: "Chemistry Lab", department: "Chemistry", zone: "Zone C", lat: 19.02280, lng: 72.85680, capacity: 80, fillLevel: 34, status: "normal", lastCleaned: "2026-02-14T07:30:00", lastUpdated: "2026-02-14T10:35:00", type: "hazardous" },
  { id: 107, name: "BIN-107", location: "Sports Complex", department: "Sports", zone: "Zone D", lat: 19.02420, lng: 72.85450, capacity: 180, fillLevel: 56, status: "warning", lastCleaned: "2026-02-14T04:00:00", lastUpdated: "2026-02-14T10:30:00", type: "recyclable" },
  { id: 108, name: "BIN-108", location: "Admin Building", department: "Administration", zone: "Zone A", lat: 19.02150, lng: 72.85600, capacity: 100, fillLevel: 22, status: "normal", lastCleaned: "2026-02-14T09:00:00", lastUpdated: "2026-02-14T10:25:00", type: "general" },
  { id: 109, name: "BIN-109", location: "Mechanical Workshop", department: "Mechanical Engg", zone: "Zone B", lat: 19.02220, lng: 72.85720, capacity: 200, fillLevel: 78, status: "warning", lastCleaned: "2026-02-13T20:00:00", lastUpdated: "2026-02-14T10:20:00", type: "general" },
  { id: 110, name: "BIN-110", location: "Parking Lot B", department: "Facilities", zone: "Zone D", lat: 19.02350, lng: 72.85400, capacity: 300, fillLevel: 41, status: "normal", lastCleaned: "2026-02-14T06:00:00", lastUpdated: "2026-02-14T10:15:00", type: "recyclable" },
  { id: 111, name: "BIN-111", location: "Auditorium Lobby", department: "Events", zone: "Zone A", lat: 19.02100, lng: 72.85570, capacity: 150, fillLevel: 95, status: "overflow", lastCleaned: "2026-02-13T15:00:00", lastUpdated: "2026-02-14T10:10:00", type: "general" },
  { id: 112, name: "BIN-112", location: "Medical Center", department: "Health Services", zone: "Zone B", lat: 19.02320, lng: 72.85500, capacity: 60, fillLevel: 50, status: "warning", lastCleaned: "2026-02-14T07:00:00", lastUpdated: "2026-02-14T10:05:00", type: "hazardous" },
];

export const cleaningTasks: CleaningTask[] = [
  { id: "TSK-001", binId: 102, binName: "BIN-102", location: "Cafeteria Main", assignedTo: "Rajesh Kumar", status: "in-progress", priority: "critical", dispatchedAt: "2026-02-14T10:00:00", slaDeadline: "2026-02-14T11:30:00" },
  { id: "TSK-002", binId: 105, binName: "BIN-105", location: "Hostel Block A", assignedTo: "Sunil Sharma", status: "pending", priority: "critical", dispatchedAt: "2026-02-14T10:15:00", slaDeadline: "2026-02-14T11:45:00" },
  { id: "TSK-003", binId: 111, binName: "BIN-111", location: "Auditorium Lobby", assignedTo: "Vikram Singh", status: "overdue", priority: "high", dispatchedAt: "2026-02-14T08:00:00", slaDeadline: "2026-02-14T09:30:00" },
  { id: "TSK-004", binId: 104, binName: "BIN-104", location: "CS Department", assignedTo: "Amit Patel", status: "pending", priority: "medium", dispatchedAt: "2026-02-14T10:30:00", slaDeadline: "2026-02-14T12:00:00" },
  { id: "TSK-005", binId: 109, binName: "BIN-109", location: "Mechanical Workshop", assignedTo: "Rajesh Kumar", status: "completed", priority: "medium", dispatchedAt: "2026-02-14T06:00:00", completedAt: "2026-02-14T07:15:00", slaDeadline: "2026-02-14T08:00:00", evidencePhoto: "/icon-192.png", notes: "Bin cleaned and liner replaced" },
  { id: "TSK-006", binId: 107, binName: "BIN-107", location: "Sports Complex", assignedTo: "Sunil Sharma", status: "completed", priority: "low", dispatchedAt: "2026-02-14T05:30:00", completedAt: "2026-02-14T06:45:00", slaDeadline: "2026-02-14T07:30:00", evidencePhoto: "/icon-192.png", notes: "Routine cleaning done" },
  { id: "TSK-007", binId: 112, binName: "BIN-112", location: "Medical Center", assignedTo: "Vikram Singh", status: "in-progress", priority: "high", dispatchedAt: "2026-02-14T09:45:00", slaDeadline: "2026-02-14T11:00:00" },
];

export const scanHistory: ScanRecord[] = [
  { id: "SCN-001", binId: 102, binName: "BIN-102", timestamp: "2026-02-14T10:55:00", fillPercentage: 89, locationVerified: true, photoUrl: "/icon-192.png", detectedWasteType: "Food waste, plastic wrappers", confidence: 94 },
  { id: "SCN-002", binId: 105, binName: "BIN-105", timestamp: "2026-02-14T10:40:00", fillPercentage: 93, locationVerified: true, photoUrl: "/icon-192.png", detectedWasteType: "Mixed household waste", confidence: 87 },
  { id: "SCN-003", binId: 111, binName: "BIN-111", timestamp: "2026-02-14T10:10:00", fillPercentage: 95, locationVerified: false, photoUrl: "/icon-192.png", detectedWasteType: "Paper, cardboard", confidence: 91 },
  { id: "SCN-004", binId: 104, binName: "BIN-104", timestamp: "2026-02-14T09:30:00", fillPercentage: 67, locationVerified: true, photoUrl: "/icon-192.png", detectedWasteType: "E-waste, paper cups", confidence: 82 },
  { id: "SCN-005", binId: 109, binName: "BIN-109", timestamp: "2026-02-14T08:00:00", fillPercentage: 78, locationVerified: true, photoUrl: "/icon-192.png", detectedWasteType: "Metal scraps, oil rags", confidence: 76 },
];

export const departmentAnalytics: DepartmentAnalytics[] = [
  { department: "Food Court", totalWaste: 450, recyclable: 80, organic: 280, general: 70, hazardous: 20 },
  { department: "Hostels", totalWaste: 380, recyclable: 120, organic: 150, general: 100, hazardous: 10 },
  { department: "Computer Science", totalWaste: 120, recyclable: 60, organic: 20, general: 35, hazardous: 5 },
  { department: "Administration", totalWaste: 95, recyclable: 40, organic: 15, general: 35, hazardous: 5 },
  { department: "Chemistry", totalWaste: 85, recyclable: 10, organic: 5, general: 30, hazardous: 40 },
  { department: "Sports", totalWaste: 150, recyclable: 70, organic: 30, general: 45, hazardous: 5 },
  { department: "Mechanical Engg", totalWaste: 200, recyclable: 30, organic: 10, general: 100, hazardous: 60 },
  { department: "Health Services", totalWaste: 70, recyclable: 5, organic: 10, general: 20, hazardous: 35 },
];

export const responseTimeData: ResponseTimeData[] = [
  { date: "Feb 8", avgResponseMin: 45, tasksCompleted: 12, slaCompliance: 78 },
  { date: "Feb 9", avgResponseMin: 38, tasksCompleted: 15, slaCompliance: 82 },
  { date: "Feb 10", avgResponseMin: 52, tasksCompleted: 10, slaCompliance: 70 },
  { date: "Feb 11", avgResponseMin: 30, tasksCompleted: 18, slaCompliance: 89 },
  { date: "Feb 12", avgResponseMin: 35, tasksCompleted: 14, slaCompliance: 85 },
  { date: "Feb 13", avgResponseMin: 42, tasksCompleted: 16, slaCompliance: 81 },
  { date: "Feb 14", avgResponseMin: 28, tasksCompleted: 20, slaCompliance: 92 },
];

export const predictions: PredictionData[] = [
  { binId: 102, binName: "BIN-102", location: "Cafeteria Main", currentFill: 89, predictedOverflowTime: "2026-02-14T13:30:00", confidence: 92, suggestedCleanTime: "2026-02-14T12:00:00", trend: "rising", dailyFillRate: 8.5 },
  { binId: 105, binName: "BIN-105", location: "Hostel Block A", currentFill: 93, predictedOverflowTime: "2026-02-14T12:15:00", confidence: 96, suggestedCleanTime: "2026-02-14T11:00:00", trend: "rising", dailyFillRate: 12.3 },
  { binId: 111, binName: "BIN-111", location: "Auditorium Lobby", currentFill: 95, predictedOverflowTime: "2026-02-14T11:45:00", confidence: 98, suggestedCleanTime: "2026-02-14T11:00:00", trend: "rising", dailyFillRate: 15.0 },
  { binId: 104, binName: "BIN-104", location: "CS Department", currentFill: 67, predictedOverflowTime: "2026-02-14T18:00:00", confidence: 78, suggestedCleanTime: "2026-02-14T16:00:00", trend: "rising", dailyFillRate: 5.2 },
  { binId: 109, binName: "BIN-109", location: "Mechanical Workshop", currentFill: 78, predictedOverflowTime: "2026-02-14T15:30:00", confidence: 85, suggestedCleanTime: "2026-02-14T14:00:00", trend: "rising", dailyFillRate: 6.8 },
  { binId: 107, binName: "BIN-107", location: "Sports Complex", currentFill: 56, predictedOverflowTime: "2026-02-14T22:00:00", confidence: 65, suggestedCleanTime: "2026-02-14T20:00:00", trend: "stable", dailyFillRate: 3.1 },
  { binId: 112, binName: "BIN-112", location: "Medical Center", currentFill: 50, predictedOverflowTime: "2026-02-15T04:00:00", confidence: 60, suggestedCleanTime: "2026-02-15T02:00:00", trend: "stable", dailyFillRate: 2.8 },
  { binId: 103, binName: "BIN-103", location: "Main Gate", currentFill: 12, predictedOverflowTime: "2026-02-15T20:00:00", confidence: 45, suggestedCleanTime: "2026-02-15T18:00:00", trend: "declining", dailyFillRate: 1.5 },
];

export const fillHistory: FillHistoryPoint[] = [
  { time: "6 AM", fill: 15 },
  { time: "7 AM", fill: 22 },
  { time: "8 AM", fill: 35 },
  { time: "9 AM", fill: 48 },
  { time: "10 AM", fill: 62 },
  { time: "11 AM", fill: 75 },
  { time: "12 PM", fill: 89 },
  { time: "1 PM", fill: 45 },
  { time: "2 PM", fill: 52 },
  { time: "3 PM", fill: 61 },
  { time: "4 PM", fill: 73 },
  { time: "5 PM", fill: 85 },
];

export const recentActivities: Activity[] = [
  { id: "ACT-001", type: "alert", message: "BIN-111 at Auditorium Lobby has overflowed!", timestamp: "2 min ago", icon: "🚨" },
  { id: "ACT-002", type: "task", message: "Cleaning task TSK-001 dispatched to Rajesh Kumar", timestamp: "15 min ago", icon: "📋" },
  { id: "ACT-003", type: "scan", message: "AI scan completed for BIN-102 — 89% fill detected", timestamp: "20 min ago", icon: "📸" },
  { id: "ACT-004", type: "clean", message: "BIN-109 cleaned by Rajesh Kumar — verified ✓", timestamp: "45 min ago", icon: "✅" },
  { id: "ACT-005", type: "alert", message: "BIN-105 fill level crossed 90% threshold", timestamp: "1 hr ago", icon: "⚠️" },
  { id: "ACT-006", type: "task", message: "Cleaning task TSK-005 completed within SLA", timestamp: "2 hrs ago", icon: "📋" },
  { id: "ACT-007", type: "scan", message: "Routine scan completed for Zone A — 3 bins checked", timestamp: "3 hrs ago", icon: "📸" },
  { id: "ACT-008", type: "clean", message: "BIN-107 cleaned by Sunil Sharma — verified ✓", timestamp: "4 hrs ago", icon: "✅" },
];

// Helper functions
export function getStatusColor(status: string): string {
  switch (status) {
    case "normal": return "#10b981";
    case "warning": return "#f59e0b";
    case "critical": return "#ef4444";
    case "overflow": return "#dc2626";
    default: return "#6b7280";
  }
}

export function getPriorityColor(priority: string): string {
  switch (priority) {
    case "low": return "#10b981";
    case "medium": return "#f59e0b";
    case "high": return "#f97316";
    case "critical": return "#ef4444";
    default: return "#6b7280";
  }
}

export function getTaskStatusColor(status: string): string {
  switch (status) {
    case "pending": return "#f59e0b";
    case "in-progress": return "#3b82f6";
    case "completed": return "#10b981";
    case "overdue": return "#ef4444";
    default: return "#6b7280";
  }
}

export function formatTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
}

export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function getTimeUntil(isoString: string): string {
  const now = new Date("2026-02-14T11:20:00");
  const target = new Date(isoString);
  const diffMs = target.getTime() - now.getTime();
  if (diffMs < 0) return "Overdue";
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 60) return `${diffMin}m`;
  const hours = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  return `${hours}h ${mins}m`;
}
