import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "./context/AppContext";
import { AuthProvider } from "./context/AuthContext";
import RewardAnimation from "./components/RewardAnimation";
import AuthGate from "./components/AuthGate";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WasteMonitor AI — Smart Campus Waste Management",
  description: "AI-Powered Smart Waste Monitoring & Analytics Platform for campus waste management with real-time bin tracking, AI detection, and predictive optimization.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0e17",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${geistMono.variable}`}>
        <AuthProvider>
          <AppProvider>
            <RewardAnimation />
            <AuthGate>{children}</AuthGate>
          </AppProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
