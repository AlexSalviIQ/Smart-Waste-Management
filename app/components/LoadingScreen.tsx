"use client";

import { Recycle } from "lucide-react";

export default function LoadingScreen() {
  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
      style={{ background: "var(--bg-primary)" }}
    >
      <div className="text-center animate-fadeInUp">
        {/* Logo */}
        <div
          className="w-24 h-24 rounded-3xl mx-auto mb-6 flex items-center justify-center relative"
          style={{
            background: "linear-gradient(135deg, #10b981, #06b6d4)",
            boxShadow: "0 12px 48px rgba(16,185,129,0.35)",
          }}
        >
          <Recycle size={48} color="white" />
          {/* Pulse ring */}
          <div
            className="absolute inset-0 rounded-3xl animate-ping"
            style={{
              background: "rgba(16,185,129,0.15)",
              animationDuration: "2s",
            }}
          />
        </div>

        {/* Title */}
        <h1
          className="text-2xl font-bold mb-1"
          style={{ color: "var(--text-primary)" }}
        >
          WasteMonitor AI
        </h1>
        <p className="text-sm mb-8" style={{ color: "var(--text-muted)" }}>
          Smart Campus Waste Management
        </p>

        {/* Loading bar */}
        <div
          className="w-48 h-1.5 rounded-full mx-auto overflow-hidden"
          style={{ background: "var(--bg-card)" }}
        >
          <div
            className="h-full rounded-full loading-bar-animation"
            style={{
              background: "linear-gradient(90deg, #10b981, #06b6d4)",
            }}
          />
        </div>
      </div>

      <style>{`
        @keyframes loadingBar {
          0% { width: 0%; margin-left: 0%; }
          50% { width: 60%; margin-left: 20%; }
          100% { width: 0%; margin-left: 100%; }
        }
        .loading-bar-animation {
          animation: loadingBar 1.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
