"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Upload,
  User,
  BarChart3,
  Bell,
  Plus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

type Role = "user" | "janitor" | "admin";
interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  roles: Role[];
}

const allNavItems: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, roles: ["user", "janitor", "admin"] },
  { href: "/detection", label: "Upload", icon: Upload, roles: ["user", "admin"] },
  { href: "/registry", label: "Create Bin", icon: Plus, roles: ["admin"] },
  { href: "/notifications", label: "Notifications", icon: Bell, roles: ["user", "janitor", "admin"] },
  { href: "/analytics", label: "Analytics", icon: BarChart3, roles: ["admin"] },
  { href: "/profile", label: "Profile", icon: User, roles: ["user", "janitor", "admin"] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { role } = useAuth();

  const navItems = allNavItems.filter((item) =>
    item.roles.includes((role as Role) || "user")
  );

  return (
    <aside className="fixed top-0 left-0 h-full z-40 hidden md:flex flex-col"
      style={{
        width: "var(--sidebar-width)",
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border-color)",
      }}
    >
      <div className="flex items-center gap-3 px-6 py-5" style={{ borderBottom: "1px solid var(--border-color)" }}>
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, #10b981, #06b6d4)",
            boxShadow: "0 4px 12px rgba(16,185,129,0.3)",
          }}
        >
          <span className="text-white text-sm font-bold">W</span>
        </div>
        <div>
          <h2 className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>WasteMonitor</h2>
          <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>AI-Powered Platform</p>
        </div>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all"
              style={{
                background: active ? "var(--accent-glow)" : "transparent",
                color: active ? "#10b981" : "var(--text-secondary)",
                borderLeft: active ? "3px solid #10b981" : "3px solid transparent",
              }}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User section at bottom */}
      <div className="px-4 py-4" style={{ borderTop: "1px solid var(--border-color)" }}>
        <div className="flex items-center gap-3 px-2">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold"
            style={{ background: "linear-gradient(135deg, #10b981, #059669)", color: "white" }}
          >
            {role === "admin" ? "AM" : role === "janitor" ? "RK" : "VJ"}
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
              {role === "admin" ? "Arjun Mehta" : role === "janitor" ? "Ravi Kumar" : "VJTI Student"}
            </p>
            <p className="text-[10px] uppercase font-bold tracking-wider" style={{ color: "#10b981" }}>
              {role || "user"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
