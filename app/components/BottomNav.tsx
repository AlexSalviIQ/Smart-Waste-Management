"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Upload,
  User,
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
  { href: "/", label: "Home", icon: LayoutDashboard, roles: ["user", "janitor", "admin"] },
  { href: "/detection", label: "Upload", icon: Upload, roles: ["user", "admin"] },
  { href: "/registry", label: "Create Bin", icon: Plus, roles: ["admin"] },
  { href: "/notifications", label: "Alerts", icon: Bell, roles: ["user", "janitor", "admin"] },
  { href: "/profile", label: "Profile", icon: User, roles: ["user", "janitor", "admin"] },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { role } = useAuth();

  const navItems = allNavItems.filter((item) =>
    item.roles.includes((role as Role) || "user")
  );

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden flex items-center justify-around"
      style={{
        background: "var(--bottomnav-bg)",
        backdropFilter: "blur(20px)",
        borderTop: "1px solid var(--border-color)",
        paddingBottom: "env(safe-area-inset-bottom, 8px)",
        paddingTop: "8px",
      }}
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex flex-col items-center gap-1 px-3 py-1 transition-all"
            style={{ color: active ? "#10b981" : "var(--text-muted)" }}
          >
            <div
              className="p-1.5 rounded-xl transition-all"
              style={{ background: active ? "var(--accent-glow)" : "transparent" }}
            >
              <Icon size={20} />
            </div>
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
