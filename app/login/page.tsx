"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { 
  Lock, 
  Mail, 
  User, 
  Phone, 
  Dumbbell, 
  ShieldCheck, 
  CheckCircle, 
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/";

  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Authed checks
  useEffect(() => {
    async function verifySession() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            router.push(data.user.role === "admin" ? "/admin" : "/dashboard");
          }
        }
      } catch (err) {
        console.error("Session scan failed:", err);
      }
    }
    verifySession();
  }, [router]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setApiError("Please fill in all layout fields.");
      return;
    }

    setLoading(true);
    setApiError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login rejected.");
      }

      router.refresh();
      if (data.user.role === "admin") {
        router.push("/admin");
      } else {
        router.push(redirectTarget === "booking" ? "/" : "/dashboard");
      }

    } catch (err: any) {
      setApiError(err.message || "An unexpected sign-in issue occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone || !password) {
      setApiError("Please fill in all registration parameters.");
      return;
    }

    setLoading(true);
    setApiError(null);

    try {
      const res = await fetch("/app/../api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Registration rejected.");
      }

      router.refresh();
      if (data.user.role === "admin") {
        router.push("/admin");
      } else {
        router.push(redirectTarget === "booking" ? "/" : "/dashboard");
      }

    } catch (err: any) {
      setApiError(err.message || "Registration failed. Please review your email pattern.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="login-module-container" className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />

      <main className="flex-grow flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        
        {/* Aesthetic background graphics */}
        <div className="absolute top-1/4 left-1/4 h-72 w-72 bg-green-200/40 rounded-full blur-3xl -z-10 animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 h-72 w-72 bg-green-300/20 rounded-full blur-3xl -z-10" />

        <div className="max-w-md w-full bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
          
          {/* Header Area */}
          <div className="bg-zinc-900 px-6 py-8 text-center text-white relative">
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white/10 to-transparent pointer-events-none" />
            
            <div className="mx-auto h-12 w-12 bg-green-500 rounded-2xl flex items-center justify-center mb-3">
              <Dumbbell className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-2xl font-black font-sans tracking-tight">SS SPORTS ARENA</h2>
            <p className="text-xs text-gray-300 mt-1 max-w-xs mx-auto">
              {activeTab === "login" 
                ? "Sign in to reserve Soccer Turf & Cricket box lawns instantly."
                : "Create an account to lock in your tournament reservations."
              }
            </p>
          </div>

          {/* Toggle Tabs selectors */}
          <div className="grid grid-cols-2 border-b border-gray-100 bg-gray-50/50 p-1">
            <button
              onClick={() => {
                setActiveTab("login");
                setApiError(null);
              }}
              className={`py-3.5 text-xs font-bold tracking-wider uppercase transition rounded-2xl ${
                activeTab === "login"
                  ? "bg-white text-green-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setActiveTab("register");
                setApiError(null);
              }}
              className={`py-3.5 text-xs font-bold tracking-wider uppercase transition rounded-2xl ${
                activeTab === "register"
                  ? "bg-white text-green-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              Register
            </button>
          </div>

          {/* Body Area */}
          <div className="p-6 sm:p-8 space-y-6">

            {/* Hint Notice for developer easy test */}
            {activeTab === "register" && (
              <div className="bg-amber-50 border border-amber-100 p-3.5 rounded-xl flex items-start space-x-2.5 text-[11px] text-amber-800">
                <Sparkles className="h-4 w-4 text-amber-600 shrink-0 mt-0.5 animate-bounce" />
                <p className="leading-normal">
                  <strong>Developer Hint:</strong> The very first profile registered on this installation is automatically granted the <strong className="uppercase">Admin Central</strong> access role!
                </p>
              </div>
            )}

            {apiError && (
              <div className="flex items-center space-x-2 bg-red-50 border border-red-100 text-red-600 p-3.5 rounded-xl text-xs font-semibold">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{apiError}</span>
              </div>
            )}

            <AnimatePresence mode="wait">
              {activeTab === "login" ? (
                <motion.form
                  key="login-form"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.15 }}
                  onSubmit={handleLoginSubmit}
                  className="space-y-4"
                >
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="sachin@gmail.com"
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-green-100 focus:border-green-600 text-gray-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-green-100 focus:border-green-600 text-gray-800"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 hover:text-gray-600 focus:outline-none"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-200 text-white font-extrabold text-xs uppercase py-3.5 rounded-xl transition shadow-sm hover:shadow"
                  >
                    {loading ? "Verifying coordinates..." : "Sign in to Arena"}
                  </button>
                </motion.form>
              ) : (
                <motion.form
                  key="register-form"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.15 }}
                  onSubmit={handleRegisterSubmit}
                  className="space-y-4"
                >
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Your Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Sachin Tendulkar"
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-green-100 focus:border-green-600 text-gray-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="sachin@gmail.com"
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-green-100 focus:border-green-600 text-gray-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Phone (WhatsApp compatible)</label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+919988776655"
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-green-100 focus:border-green-600 text-gray-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Choose Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-green-100 focus:border-green-600 text-gray-800"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 hover:text-gray-600 focus:outline-none"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-200 text-white font-extrabold text-xs uppercase py-3.5 rounded-xl transition shadow-sm hover:shadow"
                  >
                    {loading ? "Creating credentials..." : "Register Account"}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>

          </div>

          {/* Quick preset credentials table inside login view to facilitate fast evaluation */}
          <div className="bg-gray-50 border-t border-gray-100 px-6 py-4">
            <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center mb-2">Preset Sandbox Profiles</h4>
            <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-500 font-mono">
              <div className="bg-white p-2 border border-gray-100 rounded-lg">
                <span className="font-bold text-green-700 block">⚽ Admin Module</span>
                <span>admin@sportsarena.com</span>
                <span className="block mt-0.5">PW: admin123</span>
              </div>
              <div className="bg-white p-2 border border-gray-100 rounded-lg">
                <span className="font-bold text-green-700 block">🏏 Customer User</span>
                <span>sachin@gmail.com</span>
                <span className="block mt-0.5">PW: admin123</span>
              </div>
            </div>
          </div>

        </div>

      </main>

      <Footer />
    </div>
  );
}
