"use client";

import { useEffect } from "react";
import { Sparkles } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function RewardAnimation() {
  const { showRewardAnimation, dismissReward } = useApp();

  useEffect(() => {
    if (showRewardAnimation) {
      const timer = setTimeout(dismissReward, 3000);
      return () => clearTimeout(timer);
    }
  }, [showRewardAnimation, dismissReward]);

  if (!showRewardAnimation) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
      style={{ background: "rgba(0,0,0,0.4)" }}
    >
      <div
        className="pointer-events-auto text-center p-8 rounded-2xl animate-fadeInUp"
        style={{
          background: "linear-gradient(135deg, rgba(16,185,129,0.15), rgba(6,182,212,0.15))",
          border: "1px solid rgba(16,185,129,0.3)",
          backdropFilter: "blur(20px)",
        }}
      >
        <div
          className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, #10b981, #06b6d4)",
            boxShadow: "0 0 40px rgba(16,185,129,0.4)",
            animation: "pulse-badge 1.5s infinite",
          }}
        >
          <Sparkles size={36} color="white" />
        </div>
        <p className="text-2xl font-bold mb-1" style={{ color: "#10b981" }}>+10 Eco-Points!</p>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Thanks for reporting! You&apos;re making the campus cleaner 🌍
        </p>
        <button
          onClick={dismissReward}
          className="btn-primary mt-4 text-sm"
        >
          Awesome!
        </button>
      </div>
    </div>
  );
}
