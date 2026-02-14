"use client";

import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  LogIn,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Recycle,
  Sparkles,
  AlertCircle,
  Shield,
  Wrench,
  GraduationCap,
} from "lucide-react";

interface DemoAccount {
  email: string;
  password: string;
  label: string;
  role: string;
  icon: React.ComponentType<{ size?: number }>;
  color: string;
}

const demoAccounts: DemoAccount[] = [
  {
    email: "user@vjti.ac.in",
    password: "user123",
    label: "Student",
    role: "Upload photos, earn eco-points",
    icon: GraduationCap,
    color: "#3b82f6",
  },
  {
    email: "janitor@vjti.ac.in",
    password: "janitor123",
    label: "Janitor",
    role: "View alerts, validate cleanup",
    icon: Wrench,
    color: "#f59e0b",
  },
  {
    email: "admin@vjti.ac.in",
    password: "admin123",
    label: "Admin",
    role: "Analytics, create bins, full access",
    icon: Shield,
    color: "#ef4444",
  },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoggingIn(true);

    setTimeout(() => {
      const result = login(email, password);
      if (!result.success) {
        setError(result.error || "Invalid credentials");
      }
      setIsLoggingIn(false);
    }, 800);
  };

  const handleQuickLogin = (account: DemoAccount) => {
    setEmail(account.email);
    setPassword(account.password);
    setError("");
    setIsLoggingIn(true);

    setTimeout(() => {
      const result = login(account.email, account.password);
      if (!result.success) {
        setError(result.error || "Invalid credentials");
      }
      setIsLoggingIn(false);
    }, 800);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: "var(--bg-primary)" }}
    >
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute w-[600px] h-[600px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)",
            top: "-200px",
            right: "-200px",
          }}
        />
        <div
          className="absolute w-[400px] h-[400px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)",
            bottom: "-150px",
            left: "-100px",
          }}
        />
      </div>

      <div className="w-full max-w-md relative z-10 animate-fadeInUp">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div
            className="w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #10b981, #06b6d4)",
              boxShadow: "0 8px 32px rgba(16,185,129,0.3)",
            }}
          >
            <Recycle size={40} color="white" />
          </div>
          <h1
            className="text-2xl font-bold mb-1"
            style={{ color: "var(--text-primary)" }}
          >
            WasteMonitor AI
          </h1>
          <p className="text-sm flex items-center justify-center gap-1" style={{ color: "var(--text-muted)" }}>
            <Sparkles size={14} style={{ color: "#10b981" }} />
            Smart Campus Waste Management
          </p>
        </div>

        {/* Login Card */}
        <div
          className="rounded-2xl p-6 mb-4"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-color)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
          }}
        >
          <h2 className="text-lg font-bold text-center mb-5" style={{ color: "var(--text-primary)" }}>
            Sign in to your account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: "var(--text-secondary)" }}>
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-10 pointer-events-none"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@vjti.ac.in"
                  className="input input-has-icon-left"
                  style={{ paddingLeft: "44px" }}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: "var(--text-secondary)" }}>
                Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-10 pointer-events-none"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input input-has-icon-left input-has-icon-right"
                  style={{ paddingLeft: "44px", paddingRight: "44px" }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-10"
                  style={{ color: "var(--text-muted)" }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div
                className="flex items-center gap-2 p-3 rounded-xl text-sm"
                style={{
                  background: "rgba(239,68,68,0.1)",
                  border: "1px solid rgba(239,68,68,0.2)",
                  color: "#f87171",
                }}
              >
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all"
              style={{
                background: isLoggingIn
                  ? "var(--bg-card-hover)"
                  : "linear-gradient(135deg, #10b981, #059669)",
                color: "white",
                opacity: isLoggingIn ? 0.7 : 1,
                boxShadow: isLoggingIn ? "none" : "0 4px 16px rgba(16,185,129,0.3)",
              }}
            >
              {isLoggingIn ? (
                <>
                  <div
                    className="w-4 h-4 rounded-full border-2 animate-spin"
                    style={{ borderColor: "rgba(255,255,255,0.3)", borderTopColor: "white" }}
                  />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn size={16} />
                  Sign In
                </>
              )}
            </button>
          </form>
        </div>

        {/* Demo Accounts Quick Login */}
        <div
          className="rounded-2xl p-4"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-color)",
            boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
          }}
        >
          <p className="text-xs font-semibold text-center mb-3" style={{ color: "var(--text-muted)" }}>
            Quick Login — Demo Accounts
          </p>
          <div className="space-y-2">
            {demoAccounts.map((account) => {
              const Icon = account.icon;
              return (
                <button
                  key={account.email}
                  onClick={() => handleQuickLogin(account)}
                  disabled={isLoggingIn}
                  className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all"
                  style={{
                    background: "var(--bg-input)",
                    border: "1px solid var(--border-color)",
                    opacity: isLoggingIn ? 0.5 : 1,
                  }}
                >
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: `${account.color}15`, color: account.color }}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                      {account.label}
                    </p>
                    <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {account.role}
                    </p>
                  </div>
                  <LogIn size={14} style={{ color: "var(--text-muted)" }} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-[10px] mt-6" style={{ color: "var(--text-muted)" }}>
          VJTI Smart Campus • AI-Powered Waste Monitoring
        </p>
      </div>
    </div>
  );
}
