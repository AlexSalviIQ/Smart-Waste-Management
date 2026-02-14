"use client";

import { useState, useRef, useCallback } from "react";
import {
  Bell,
  AlertTriangle,
  Camera,
  CheckCircle2,
  MapPin,
  Upload,
  X,
  ImageIcon,
  Plus,
  Send,
  Megaphone,
  Info,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { getStatusColor } from "../lib/data";

export default function NotificationsPage() {
  const { notifications, validateCleanup, bins, createNotification } = useApp();
  const { role } = useAuth();
  const [validatingId, setValidatingId] = useState<number | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Admin create notification modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newNotifTitle, setNewNotifTitle] = useState("");
  const [newNotifMessage, setNewNotifMessage] = useState("");
  const [newNotifPriority, setNewNotifPriority] = useState<"info" | "warning" | "critical">("info");

  const criticalNotifs = notifications.filter((n) => n.type !== "admin" && n.fillLevel >= 80);
  const adminNotifs = notifications.filter((n) => n.type === "admin");
  const allNotifs = [...criticalNotifs, ...adminNotifs];

  // Camera
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 } },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 100);
    } catch {
      alert("Camera access denied or unavailable.");
    }
  }, []);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }, []);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const v = videoRef.current;
    const c = canvasRef.current;
    c.width = v.videoWidth || 640;
    c.height = v.videoHeight || 480;
    c.getContext("2d")?.drawImage(v, 0, 0, c.width, c.height);
    setCapturedPhoto(c.toDataURL("image/jpeg", 0.85));
    stopCamera();
  }, [stopCamera]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setCapturedPhoto(URL.createObjectURL(file));
  };

  const handleValidate = () => {
    if (validatingId && capturedPhoto) {
      validateCleanup(validatingId, capturedPhoto);
      setValidatingId(null);
      setCapturedPhoto(null);
      stopCamera();
    }
  };

  const cancelValidation = () => {
    setValidatingId(null);
    setCapturedPhoto(null);
    stopCamera();
  };

  const handleCreateNotification = () => {
    if (newNotifTitle.trim() && newNotifMessage.trim()) {
      createNotification(newNotifTitle.trim(), newNotifMessage.trim(), newNotifPriority);
      setNewNotifTitle("");
      setNewNotifMessage("");
      setNewNotifPriority("info");
      setShowCreateModal(false);
    }
  };

  const getRoleSubtitle = () => {
    if (role === "janitor") return "Bins that need attention — validate after cleanup";
    if (role === "admin") return "Manage alerts and send notifications";
    return "Stay updated on bin statuses and campus alerts";
  };

  return (
    <div className="animate-fadeInUp">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
            <Bell size={24} style={{ color: "#10b981" }} />
            Notifications
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            {getRoleSubtitle()}
          </p>
        </div>
        {role === "admin" && (
          <button onClick={() => setShowCreateModal(true)} className="btn-primary">
            <Plus size={16} /> Create Notification
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
        <div className="stat-card">
          <p className="text-2xl font-bold" style={{ color: "#ef4444" }}>{criticalNotifs.filter((n) => n.type === "overflow").length}</p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>Auto-Detected Overflow</p>
        </div>
        <div className="stat-card">
          <p className="text-2xl font-bold" style={{ color: "#f59e0b" }}>{criticalNotifs.filter((n) => n.type === "user_report").length}</p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>User Reports</p>
        </div>
        <div className="stat-card hidden sm:block">
          <p className="text-2xl font-bold" style={{ color: "#10b981" }}>{bins.filter((b) => b.fillLevel < 80).length}</p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>Bins OK</p>
        </div>
      </div>

      {/* Admin Notifications (broadcasts) */}
      {adminNotifs.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
            <Megaphone size={16} style={{ color: "#3b82f6" }} />
            Announcements
          </h2>
          <div className="space-y-2">
            {adminNotifs.map((notif) => {
              const priorityColors = {
                info: { bg: "rgba(59,130,246,0.1)", border: "rgba(59,130,246,0.3)", text: "#60a5fa", icon: Info },
                warning: { bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.3)", text: "#fbbf24", icon: AlertTriangle },
                critical: { bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.3)", text: "#f87171", icon: AlertTriangle },
              };
              const pStyle = priorityColors[notif.priority || "info"];
              const PIcon = pStyle.icon;
              return (
                <div
                  key={notif.id}
                  className="card"
                  style={{ borderLeft: `4px solid ${pStyle.text}` }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: pStyle.bg }}
                    >
                      <PIcon size={18} style={{ color: pStyle.text }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                          {notif.title}
                        </p>
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase"
                          style={{ background: pStyle.bg, color: pStyle.text }}
                        >
                          {notif.priority}
                        </span>
                      </div>
                      <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                        {notif.message}
                      </p>
                      <p className="text-[10px] mt-1" style={{ color: "var(--text-muted)" }}>
                        {new Date(notif.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bin Alerts */}
      {criticalNotifs.length === 0 ? (
        <div className="card text-center py-16">
          <CheckCircle2 size={48} className="mx-auto mb-4" style={{ color: "#10b981" }} />
          <h3 className="text-xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>All Clear! 🎉</h3>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>No bins need attention right now.</p>
        </div>
      ) : (
        <div>
          <h2 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
            <AlertTriangle size={16} style={{ color: "#ef4444" }} />
            Bin Alerts ({criticalNotifs.length})
          </h2>
          <div className="space-y-3">
            {criticalNotifs.map((notif) => {
              const statusKey = notif.fillLevel >= 95 ? "overflow" : "critical";
              return (
                <div
                  key={notif.id}
                  className="card"
                  style={{ borderLeft: `4px solid ${getStatusColor(statusKey)}` }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{
                          background: notif.type === "user_report" ? "rgba(245,158,11,0.12)" : "rgba(239,68,68,0.12)",
                        }}
                      >
                        {notif.type === "user_report" ? (
                          <ImageIcon size={18} style={{ color: "#f59e0b" }} />
                        ) : (
                          <AlertTriangle size={18} style={{ color: "#ef4444" }} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                            {notif.binName}
                          </p>
                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                            style={{
                              background: `${getStatusColor(statusKey)}15`,
                              color: getStatusColor(statusKey),
                            }}
                          >
                            {notif.fillLevel}%
                          </span>
                          {notif.type === "user_report" && (
                            <span
                              className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                              style={{ background: "rgba(245,158,11,0.1)", color: "#f59e0b" }}
                            >
                              User Report
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                          <span className="flex items-center gap-1"><MapPin size={10} /> {notif.location}</span>
                          <span>{new Date(notif.timestamp).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Janitor: Validate button */}
                    {role === "janitor" && (
                      <button
                        onClick={() => setValidatingId(notif.binId)}
                        className="btn-primary text-xs flex-shrink-0 w-full sm:w-auto justify-center"
                      >
                        <CheckCircle2 size={14} /> Validate Cleanup
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── Janitor Validation Modal ─── */}
      {validatingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }} onClick={cancelValidation}>
          <div className="card w-full max-w-md animate-fadeInUp" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>Upload Cleanup Proof</h3>
              <button onClick={cancelValidation} style={{ color: "var(--text-muted)" }}><X size={20} /></button>
            </div>

            <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>
              Take a photo of the cleaned bin to validate and remove this notification.
            </p>

            <canvas ref={canvasRef} className="hidden" />
            <input ref={fileRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />

            {capturedPhoto ? (
              <div className="mb-4">
                <img src={capturedPhoto} alt="Cleanup proof" className="w-full rounded-xl" />
                <button onClick={() => setCapturedPhoto(null)} className="btn-secondary text-xs mt-2 w-full justify-center">
                  Retake
                </button>
              </div>
            ) : cameraActive ? (
              <div className="mb-4">
                <div className="rounded-xl overflow-hidden" style={{ background: "#000", aspectRatio: "16/10" }}>
                  <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                </div>
                <div className="flex gap-2 mt-2">
                  <button onClick={capturePhoto} className="btn-primary flex-1 justify-center text-xs">
                    <Camera size={14} /> Capture
                  </button>
                  <button onClick={stopCamera} className="btn-secondary text-xs">Stop</button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2 mb-4">
                <button onClick={startCamera} className="btn-primary flex-1 justify-center text-xs">
                  <Camera size={14} /> Camera
                </button>
                <button onClick={() => fileRef.current?.click()} className="btn-secondary flex-1 justify-center text-xs">
                  <Upload size={14} /> Gallery
                </button>
              </div>
            )}

            <button
              onClick={handleValidate}
              disabled={!capturedPhoto}
              className="btn-primary w-full justify-center"
              style={{ opacity: capturedPhoto ? 1 : 0.5 }}
            >
              <CheckCircle2 size={16} /> Confirm Cleanup
            </button>
          </div>
        </div>
      )}

      {/* ─── Admin Create Notification Modal ─── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }} onClick={() => setShowCreateModal(false)}>
          <div className="card w-full max-w-md animate-fadeInUp" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                <Megaphone size={20} style={{ color: "#10b981" }} />
                Create Notification
              </h3>
              <button onClick={() => setShowCreateModal(false)} style={{ color: "var(--text-muted)" }}><X size={20} /></button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                  Title
                </label>
                <input
                  type="text"
                  value={newNotifTitle}
                  onChange={(e) => setNewNotifTitle(e.target.value)}
                  placeholder="e.g., Maintenance Scheduled"
                  className="input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                  Message
                </label>
                <textarea
                  value={newNotifMessage}
                  onChange={(e) => setNewNotifMessage(e.target.value)}
                  placeholder="Describe the notification..."
                  className="input"
                  style={{ minHeight: 80, resize: "vertical" }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                  Priority
                </label>
                <div className="flex gap-2">
                  {(["info", "warning", "critical"] as const).map((p) => {
                    const colors = {
                      info: { bg: "#3b82f615", border: "#3b82f640", text: "#60a5fa" },
                      warning: { bg: "#f59e0b15", border: "#f59e0b40", text: "#fbbf24" },
                      critical: { bg: "#ef444415", border: "#ef444440", text: "#f87171" },
                    };
                    return (
                      <button
                        key={p}
                        onClick={() => setNewNotifPriority(p)}
                        className="flex-1 py-2 rounded-xl text-xs font-semibold capitalize transition-all"
                        style={{
                          background: newNotifPriority === p ? colors[p].bg : "var(--bg-input)",
                          border: `1px solid ${newNotifPriority === p ? colors[p].border : "var(--border-color)"}`,
                          color: newNotifPriority === p ? colors[p].text : "var(--text-muted)",
                        }}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                onClick={handleCreateNotification}
                disabled={!newNotifTitle.trim() || !newNotifMessage.trim()}
                className="btn-primary w-full justify-center mt-2"
                style={{ opacity: newNotifTitle.trim() && newNotifMessage.trim() ? 1 : 0.5 }}
              >
                <Send size={16} /> Send Notification
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
