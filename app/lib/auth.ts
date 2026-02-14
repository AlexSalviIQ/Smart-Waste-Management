"use client";

// ─── Types ───────────────────────────────────────────────────
export type UserRole = "user" | "janitor" | "admin";

export interface AuthUser {
  id: string;
  email: string;
  password: string;
  name: string;
  avatar: string;
  role: UserRole;
  department: string;
}

// ─── Demo Accounts ───────────────────────────────────────────
export const demoUsers: AuthUser[] = [
  {
    id: "usr-001",
    email: "user@vjti.ac.in",
    password: "user123",
    name: "Arjun Mehta",
    avatar: "AM",
    role: "user",
    department: "Computer Engineering",
  },
  {
    id: "jan-001",
    email: "janitor@vjti.ac.in",
    password: "janitor123",
    name: "Ramesh Patil",
    avatar: "RP",
    role: "janitor",
    department: "Campus Maintenance",
  },
  {
    id: "adm-001",
    email: "admin@vjti.ac.in",
    password: "admin123",
    name: "Dr. Priya Sharma",
    avatar: "PS",
    role: "admin",
    department: "Administration",
  },
];

// ─── Auth Functions ──────────────────────────────────────────
export function authenticateUser(email: string, password: string): AuthUser | null {
  const user = demoUsers.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  return user || null;
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case "user": return "Student";
    case "janitor": return "Janitor";
    case "admin": return "Admin";
  }
}

export function getRoleColor(role: UserRole): string {
  switch (role) {
    case "user": return "#3b82f6";
    case "janitor": return "#f59e0b";
    case "admin": return "#ef4444";
  }
}
