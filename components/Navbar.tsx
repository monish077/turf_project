"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Activity, Dumbbell, User, Shield, LogOut, CheckSquare, Sparkles } from "lucide-react";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "admin" | "customer";
}

export default function Navbar() {
  const [user, setUser] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setUser(data.user);
          }
        }
      } catch (err) {
        console.error("Failed to fetch session:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, [pathname]); // Refresh user payload when changing route

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        setUser(null);
        router.refresh();
        router.push("/login");
      }
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <header id="app-navbar" className="sticky top-0 z-50 bg-white border-b border-gray-100 backdrop-blur-md bg-white/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo Branding */}
          <div className="flex items-center space-x-3">
            <Link href="/" className="flex items-center space-x-2 group">
              <div className="p-2 bg-green-600 rounded-lg text-white group-hover:bg-green-700 transition">
                <Dumbbell className="h-5 w-5 animate-pulse" />
              </div>
              <span className="font-sans font-extrabold tracking-tight text-xl text-gray-900 group-hover:text-green-600 transition">
                SS SPORTS <span className="text-green-600 font-bold font-mono">ARENA</span>
              </span>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link
              href="/"
              className={`text-sm font-medium transition ${
                pathname === "/" ? "text-green-600" : "text-gray-600 hover:text-green-600"
              }`}
            >
              Home Turf
            </Link>

            {user && user.role === "customer" && (
              <Link
                href="/dashboard"
                className={`text-sm font-medium flex items-center space-x-1.5 transition ${
                  pathname === "/dashboard" ? "text-green-600" : "text-gray-600 hover:text-green-600"
                }`}
              >
                <User className="h-4 w-4" />
                <span>My Bookings</span>
              </Link>
            )}

            {user && user.role === "admin" && (
              <Link
                href="/admin"
                className={`text-sm font-medium flex items-center space-x-1.5 transition ${
                  pathname.startsWith("/admin") ? "text-green-600" : "text-gray-600 hover:text-green-600"
                }`}
              >
                <Shield className="h-4 w-4 text-green-600" />
                <span className="text-green-700 font-bold uppercase tracking-wider text-xs">Admin Central</span>
              </Link>
            )}
          </nav>

          {/* Action Call / User profile widget */}
          <div className="flex items-center space-x-4">
            {loading ? (
              <div className="h-4 w-12 bg-gray-100 rounded animate-pulse" />
            ) : user ? (
              <div className="flex items-center space-x-4">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-semibold text-gray-800">{user.name}</span>
                  <span className="text-[10px] font-mono text-gray-400 capitalize bg-gray-100 px-1.5 py-0.5 rounded-full mt-0.5 self-end">
                    {user.role}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 hover:text-red-700 transition px-3 py-2 rounded-lg"
                  title="Logout"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition shadow-sm hover:shadow"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
