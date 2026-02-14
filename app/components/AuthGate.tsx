"use client";

import { useAuth } from "../context/AuthContext";
import LoginPage from "../login/page";
import LoadingScreen from "./LoadingScreen";
import Sidebar from "./Sidebar";
import BottomNav from "./BottomNav";
import ThemeToggle from "./ThemeToggle";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const { authUser, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!authUser) {
    return <LoginPage />;
  }

  return (
    <div className="main-layout">
      <Sidebar />
      <BottomNav />
      {/* Global Header with ThemeToggle */}
      <div
        className="fixed top-0 right-0 z-30 flex items-center gap-3 px-4 py-3"
        style={{
          left: "var(--sidebar-width)",
        }}
      >
        <div className="flex-1" />
        <ThemeToggle />
      </div>
      <main className="content-area" style={{ paddingTop: "56px" }}>
        {children}
      </main>
    </div>
  );
}
