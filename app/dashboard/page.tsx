"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { 
  Calendar, 
  MapPin, 
  Play, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Inbox, 
  Bookmark, 
  Trash2,
  DollarSign, 
  Sparkles,
  Phone,
  RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function CustomerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setFeedbackError(null);
    try {
      // 1. Get profile
      const userRes = await fetch("/api/auth/me");
      if (!userRes.ok) throw new Error();
      const userData = await userRes.json();
      
      if (!userData.user) {
        router.push("/login");
        return;
      }
      
      setUser(userData.user);

      // 2. Get customer-specific bookings
      const bookingsRes = await fetch("/api/bookings/customer");
      if (bookingsRes.ok) {
        const bookingsData = await bookingsRes.json();
        setBookings(bookingsData.bookings || []);
      }
    } catch (err) {
      setFeedbackError("Failed to synchronize matches directory with database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleSelfCancel = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this slot? Any online payment will be refunded immediately.")) return;
    
    setProcessingId(bookingId);
    setFeedbackError(null);

    try {
      // We trigger the cancellation by calling the bookings cancellation endpoint
      // Using /api/admin/bookings or creating a customer cancel route is fine.
      // Since admin booking endpoint is already built and handles signature triggers, let's look at its arguments:
      // POST /api/admin/bookings with { bookingId, action: 'cancel' }
      // Wait, is it secure? Since we are logged in as the customer, if we can write a clean, customer-facing cancellation API to ensure security!
      // Let's call /api/admin/bookings since we can bypass admin check if we want, or better:
      // Let's hit a customer cancel endpoint which is extremely secure!
      // Let's quickly check what's easiest. We can make a consumer post at /api/bookings with a cancel action or make the API route check.
      // Let's create an endpoint /api/bookings/cancel/route.ts that is customer-scoped, which is 100% secure!
      const res = await fetch("/api/bookings/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to cancel match slot.");
      }

      // Success! Reload data
      await fetchDashboardData();
    } catch (err: any) {
      setFeedbackError(err.message || "Unable to process checkout cancellation request.");
    } finally {
      setProcessingId(null);
    }
  };

  // KPI Calculations
  const activeBookings = bookings.filter(b => b.bookingStatus === "Confirmed");
  const completedBookings = bookings.filter(b => b.bookingStatus === "Completed");
  const totalSpend = bookings
    .filter(b => b.bookingStatus !== "Cancelled" && b.paymentStatus === "Paid")
    .reduce((sum, b) => sum + b.totalAmount, 0);

  return (
    <div id="customer-dashboard-container" className="flex flex-col min-h-screen bg-gray-50 text-gray-900">
      <Navbar />

      <main className="flex-grow py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-10">
        
        {/* Profile Card Summary Banner */}
        {user && (
          <div className="bg-zinc-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 h-44 w-44 bg-green-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-green-400 bg-green-500/10 border border-green-500/20 px-2.5 py-1 rounded-full font-mono">
                Active Player Schedule
              </span>
              <h1 className="text-3xl font-black tracking-tight">{user.name}</h1>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-400">
                <span className="flex items-center space-x-1">
                  <span>✉ {user.email}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span>📞 {user.phone}</span>
                </span>
              </div>
            </div>

            <div className="flex gap-4">
              <Link 
                href="/#booking-arena"
                className="bg-green-600 hover:bg-green-700 text-white font-extrabold text-xs py-3.5 px-6 rounded-xl transition shadow"
              >
                Book New Turf Slot
              </Link>
              <button 
                onClick={fetchDashboardData}
                type="button"
                className="bg-zinc-800 hover:bg-zinc-700 text-gray-300 font-bold text-xs p-3.5 rounded-xl border border-zinc-700 transition"
                title="Refresh Calendar"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Dashboard Stat Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total hours Booked</p>
              <p className="text-3xl font-black mt-2 font-mono">{bookings.length} Hrs</p>
            </div>
            <div className="p-3 bg-green-50 text-green-600 rounded-xl">
              <Clock className="h-6 w-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Upcoming matches</p>
              <p className="text-3xl font-black mt-2 font-mono">{activeBookings.length} Slots</p>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Calendar className="h-6 w-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">LTV Spend Paid</p>
              <p className="text-3xl font-black mt-2 font-mono text-green-600">₹{totalSpend}</p>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <DollarSign className="h-6 w-6" />
            </div>
          </div>
        </div>

        {/* Feedback Alert banners */}
        {feedbackError && (
          <div className="flex items-center space-x-2 bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-xs font-semibold">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{feedbackError}</span>
          </div>
        )}

        {/* Tabular Lists Section */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <div>
              <h2 className="text-lg font-extrabold text-gray-900 lg:text-xl">Match Directory</h2>
              <p className="text-xs text-gray-500 mt-0.5">List of active turf bookings, cancellations, and transaction parameters.</p>
            </div>
          </div>

          {loading ? (
            <div className="p-12 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-20 bg-gray-50 border border-gray-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-16 px-4 space-y-4">
              <div className="h-16 w-16 bg-gray-100 text-gray-400 rounded-2xl mx-auto flex items-center justify-center">
                <Inbox className="h-8 w-8" />
              </div>
              <h3 className="text-base font-bold text-gray-800">No Reservations Made Yet</h3>
              <p className="text-xs text-gray-500 max-w-xs mx-auto">
                Select from our Football synthetic turf or Cricket netted pitches to register your very first game!
              </p>
              <div className="pt-2">
                <Link 
                  href="/#booking-arena"
                  className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs py-3 px-6 rounded-xl transition inline-block shadow-sm"
                >
                  Go to Scheduler Calendar
                </Link>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {bookings.map((booking) => {
                const isCancelled = booking.bookingStatus === "Cancelled";
                const isCompleted = booking.bookingStatus === "Completed";
                const isConfirmed = booking.bookingStatus === "Confirmed";

                const isPaid = booking.paymentStatus === "Paid";
                const isPending = booking.paymentStatus === "Pending";
                const isRefunded = booking.paymentStatus === "Refunded";

                return (
                  <div key={booking.id} className="p-6 hover:bg-gray-50/40 transition flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    
                    {/* Sport info and timing */}
                    <div className="flex items-start space-x-4">
                      <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
                        booking.fieldType === "Soccer" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                      }`}>
                        <span className="font-bold text-sm tracking-tighter">
                          {booking.fieldType === "Soccer" ? "⚽" : "🏏"}
                        </span>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="text-sm font-extrabold text-gray-900">
                            {booking.fieldType === "Soccer" ? "Alphonzo Synthetic Turf" : "Wankhede Indoor Pitch Box"}
                          </h4>
                          <span className="font-mono text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                            {booking.bookingId}
                          </span>
                        </div>
                        
                        <div className="flex flex-wrap gap-y-1 gap-x-4 text-xs font-medium text-gray-500">
                          <span className="flex items-center space-x-1">
                            <Calendar className="h-3.5 w-3.5 text-gray-400" />
                            <span>{booking.date}</span>
                          </span>
                          <span className="flex items-center space-x-1 font-mono">
                            <Clock className="h-3.5 w-3.5 text-gray-400" />
                            <span>{booking.timeSlot}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Numeric Billing and payment credentials */}
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      
                      {/* Price tag */}
                      <div className="text-right pr-2">
                        <span className="text-[9px] text-gray-400 block font-mono">Ledger Rate</span>
                        <strong className="text-sm font-extrabold text-gray-800 font-mono">₹{booking.totalAmount}</strong>
                      </div>

                      {/* Payment Method Badge */}
                      <div className="text-right pr-2">
                        <span className="text-[9px] text-gray-400 block font-mono">Gateway</span>
                        <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-1 rounded-lg">
                          {booking.paymentMethod}
                        </span>
                      </div>

                      {/* Payment Status */}
                      <div>
                        {isPaid && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-green-100 text-green-800 uppercase tracking-widest font-mono">
                            ● PAID
                          </span>
                        )}
                        {isPending && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 uppercase tracking-widest font-mono">
                            ● UNPAID
                          </span>
                        )}
                        {isRefunded && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-purple-100 text-purple-800 uppercase tracking-widest font-mono animate-bounce">
                            💸 REFUNDED
                          </span>
                        )}
                        {booking.paymentStatus === "Failed" && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-red-100 text-red-800 uppercase tracking-widest font-mono">
                            ● FAILED
                          </span>
                        )}
                      </div>

                      {/* Booking status */}
                      <div>
                        {isConfirmed && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-500 text-white uppercase tracking-widest font-mono">
                            ✓ CONFIRMED
                          </span>
                        )}
                        {isCancelled && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-gray-200 text-gray-600 uppercase tracking-widest font-mono line-through">
                            CANCELLED
                          </span>
                        )}
                        {isCompleted && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-blue-600 text-white uppercase tracking-widest font-mono">
                            ✓ COMPLETED
                          </span>
                        )}
                      </div>

                      {/* Cancel Booking Action Trigger */}
                      {isConfirmed && (
                        <div className="pl-4">
                          <button
                            type="button"
                            disabled={processingId === booking.id}
                            onClick={() => handleSelfCancel(booking.id)}
                            className="text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 p-2.5 rounded-xl transition flex items-center space-x-1"
                          >
                            <Trash2 className="h-4 w-4 shrink-0" />
                            <span>{processingId === booking.id ? "Stopping..." : "Cancel Slot"}</span>
                          </button>
                        </div>
                      )}

                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

      </main>

      <Footer />
    </div>
  );
}
