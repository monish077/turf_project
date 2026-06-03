"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { 
  BarChart, 
  Bar, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { 
  ShieldAlert, 
  Users, 
  TrendingUp, 
  Calendar, 
  Clock, 
  DollarSign, 
  Settings, 
  Smartphone, 
  Mail, 
  AlertTriangle, 
  Wrench, 
  CheckCircle,
  Search,
  Filter,
  RefreshCw,
  MessageSquare,
  Sparkles,
  Layers,
  Inbox
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const COLORS = ["#16a34a", "#3b82f6", "#dc2626", "#a855f7"];

export default function AdminDashboard() {
  const router = useRouter();
  const [adminUser, setAdminUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"analytics" | "bookings" | "fields" | "communications">("analytics");

  // Data states
  const [kpis, setKpis] = useState<any>(null);
  const [weeklyTimeline, setWeeklyTimeline] = useState<any[]>([]);
  const [distribution, setDistribution] = useState<any[]>([]);
  const [statusRatios, setStatusRatios] = useState<any[]>([]);
  const [bookingsList, setBookingsList] = useState<any[]>([]);
  const [fieldsList, setFieldsList] = useState<any[]>([]);
  const [notificationLogs, setNotificationLogs] = useState<any[]>([]);

  // Search / Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSportFilter, setSelectedSportFilter] = useState("All");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("All");

  // Action loaders
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchAdminData = async () => {
    setLoading(true);
    setActionError(null);
    try {
      // 1. Verify admin privilege
      const meRes = await fetch("/api/auth/me");
      if (!meRes.ok) throw new Error();
      const meData = await meRes.json();
      
      if (!meData.user || meData.user.role !== "admin") {
        router.push("/login");
        return;
      }
      setAdminUser(meData.user);

      // 2. Fetch analytics
      const analyticsRes = await fetch("/api/admin/analytics");
      if (analyticsRes.ok) {
        const ad = await analyticsRes.json();
        setKpis(ad.kpis);
        setWeeklyTimeline(ad.weeklyTimeline);
        setDistribution(ad.distribution);
        setStatusRatios(ad.statusRatios);
      }

      // 3. Fetch bookings listing
      const bookingsRes = await fetch("/api/admin/bookings");
      if (bookingsRes.ok) {
        const bd = await bookingsRes.json();
        setBookingsList(bd.bookings || []);
      }

      // 4. Fetch fields list
      const fieldsRes = await fetch("/api/fields");
      if (fieldsRes.ok) {
        const fd = await fieldsRes.json();
        setFieldsList(fd.fields || []);
      }

      // 5. Fetch notification logs
      const logsRes = await fetch("/api/admin/notifications");
      if (logsRes.ok) {
        const ld = await logsRes.json();
        setNotificationLogs(ld.logs || []);
      }

    } catch (err) {
      setActionError("Administrative clearance key rejected. Re-login as administrator.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [router]);

  // Handle manual field maintenance status updates
  const handleToggleFieldStatus = async (id: string, currentStatus: "Active" | "Maintenance") => {
    const nextStatus = currentStatus === "Active" ? "Maintenance" : "Active";
    setProcessingId(id);
    setActionError(null);
    try {
      const res = await fetch("/api/admin/fields", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to toggle field status.");
      }

      // Hot reload fields
      const fieldsRes = await fetch("/api/fields");
      if (fieldsRes.ok) {
        const fd = await fieldsRes.json();
        setFieldsList(fd.fields || []);
      }

    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  // Process Admin Actions: Cancel/Refund or Complete booking
  const handleBookingAction = async (bookingId: string, action: "cancel" | "complete") => {
    if (action === "cancel" && !confirm("Confirm administrator override: cancel and trigger Razorpay cash refund?")) return;
    
    setProcessingId(bookingId + action);
    setActionError(null);

    try {
      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, action })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to execute database override.");
      }

      // Reload admin structures
      await fetchAdminData();

    } catch (err: any) {
      setActionError(err.message || "Something went wrong.");
    } finally {
      setProcessingId(null);
    }
  };

  // Client Side Filtering on Table
  const filteredBookings = bookingsList.filter(b => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      b.bookingId.toLowerCase().includes(query) ||
      b.customer.name.toLowerCase().includes(query) ||
      b.customer.email.toLowerCase().includes(query) ||
      b.customer.phone.toLowerCase().includes(query);

    const matchesSport = selectedSportFilter === "All" || b.fieldType === selectedSportFilter;
    const matchesStatus = selectedStatusFilter === "All" || b.bookingStatus === selectedStatusFilter;

    return matchesSearch && matchesSport && matchesStatus;
  });

  return (
    <div id="admin-module-container" className="flex flex-col min-h-screen bg-gray-50 text-gray-950">
      <Navbar />

      {/* Main Container */}
      <main className="flex-grow py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-10">
        
        {/* Admin Header Title */}
        <div className="bg-zinc-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center space-x-1 px-3 py-1 bg-green-500/15 border border-green-500/20 text-xs font-bold text-green-400 rounded-full uppercase tracking-widest font-mono">
              🛡️ Operating Command
            </span>
            <h1 className="text-3xl font-black tracking-tight">Arena Command Center</h1>
            <p className="text-xs text-zinc-400">Manage real-time bookings calendar grids, process refunds override, and view analytics.</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={fetchAdminData}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 font-bold text-xs p-3.5 rounded-xl transition flex items-center space-x-2"
              title="Hot Reload"
            >
              <RefreshCw className="h-4 w-4 animate-spin-slow" />
              <span>Full Reload</span>
            </button>
          </div>
        </div>

        {/* Global Feedback Banner */}
        {actionError && (
          <div className="flex items-center space-x-2 bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-xs font-semibold">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {/* Navigation Tabs Panel bar */}
        <div className="flex border-b border-gray-200 bg-white p-1 rounded-2xl shadow-sm overflow-x-auto gap-1">
          <button
            onClick={() => setActiveTab("analytics")}
            className={`py-3 px-6 text-xs font-black tracking-wider uppercase shrink-0 transition rounded-xl flex items-center space-x-2 ${
              activeTab === "analytics"
                ? "bg-green-600 text-white shadow"
                : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Dashboard Revenue Analytics</span>
          </button>

          <button
            onClick={() => setActiveTab("bookings")}
            className={`py-3 px-6 text-xs font-black tracking-wider uppercase shrink-0 transition rounded-xl flex items-center space-x-2 ${
              activeTab === "bookings"
                ? "bg-green-600 text-white shadow"
                : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Reservations Directory ({bookingsList.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("fields")}
            className={`py-3 px-6 text-xs font-black tracking-wider uppercase shrink-0 transition rounded-xl flex items-center space-x-2 ${
              activeTab === "fields"
                ? "bg-green-600 text-white shadow"
                : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Pitch Maintainance</span>
          </button>

          <button
            onClick={() => setActiveTab("communications")}
            className={`py-3 px-6 text-xs font-black tracking-wider uppercase shrink-0 transition rounded-xl flex items-center space-x-2 ${
              activeTab === "communications"
                ? "bg-green-600 text-white shadow"
                : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Message Deliveries logs</span>
          </button>
        </div>

        {/* --- Render Active Tab Module --- */}

        {loading ? (
          <div className="bg-white p-12 rounded-3xl border border-gray-100 text-center space-y-4 shadow-sm animate-pulse">
            <div className="h-6 w-32 bg-gray-100 mx-auto rounded" />
            <div className="h-4 w-48 bg-gray-50 mx-auto rounded" />
            <div className="h-36 w-full bg-gray-50 rounded" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {/* -- Tab 1: Analytics Dashboard -- */}
            {activeTab === "analytics" && kpis && (
              <motion.div
                key="analytics-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-10"
              >
                {/* Analytics KPI counters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Gross Revenues (Gross)</p>
                      <p className="text-2xl font-black mt-2 font-mono text-green-600">₹{kpis.totalRevenue}</p>
                    </div>
                    <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                      <DollarSign className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Payments Collected</p>
                      <p className="text-2xl font-black mt-2 font-mono text-zinc-900">₹{kpis.paidRevenue}</p>
                    </div>
                    <div className="p-3 bg-gray-50 text-gray-700 rounded-xl">
                      <CheckCircle className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Unpaid Cash-Bookings</p>
                      <p className="text-2xl font-black mt-2 font-mono text-amber-600">₹{kpis.pendingRevenueCount}</p>
                    </div>
                    <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                      <Clock className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Arena Occupancy rates</p>
                      <p className="text-2xl font-black mt-2 font-mono text-blue-600">{kpis.occupancyRate}%</p>
                    </div>
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                  </div>
                </div>

                {/* Main Diagrams row */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Revenue timeline Area Chart */}
                  <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                    <div>
                      <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center space-x-2">
                        <span>Revenues Timeline reports</span>
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">Timeline representation of gross collections compiled over the last 7 week days.</p>
                    </div>
                    <div className="h-[320px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={weeklyTimeline}>
                          <defs>
                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#16a34a" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                          <XAxis dataKey="name" tick={{ fontSize: 9 }} stroke="#9ca3af" />
                          <YAxis tick={{ fontSize: 9 }} stroke="#9ca3af" />
                          <ChartTooltip wrapperStyle={{ fontSize: "11px" }} />
                          <Area type="monotone" dataKey="revenue" stroke="#16a34a" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Sport preferences Pie chart */}
                  <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest">Sport lawn choices</h3>
                      <p className="text-xs text-gray-500 mt-0.5">Soccer Turf vs Cricket pitch reserving preferences.</p>
                    </div>

                    <div className="h-56 w-full flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={distribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {distribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <ChartTooltip />
                          <Legend wrapperStyle={{ fontSize: "10px" }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 text-[10px] space-y-1.5 font-mono text-gray-500">
                      <div className="flex justify-between">
                        <span>Soccer Court count:</span>
                        <span className="font-bold text-green-700">{distribution[0]?.value || 0} slots</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Cricket net count:</span>
                        <span className="font-bold text-blue-900">{distribution[1]?.value || 0} slots</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* -- Tab 2: Bookings Directory list overrides -- */}
            {activeTab === "bookings" && (
              <motion.div
                key="bookings-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden"
              >
                {/* Search Bar / Filters board */}
                <div className="p-6 bg-gray-50/50 border-b border-gray-100 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                  <div className="relative w-full lg:max-w-xs">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search code, customer name or phone..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-gray-200 bg-white rounded-xl text-xs focus:outline-none focus:ring-4 focus:ring-green-100 focus:border-green-600"
                    />
                  </div>

                  <div className="flex flex-wrap gap-3 w-full lg:w-auto">
                    {/* Sport filters */}
                    <div className="flex items-center space-x-2 bg-white px-3 py-1.5 border border-gray-200 rounded-xl text-xs">
                      <span className="text-gray-400">Sport:</span>
                      <select 
                        value={selectedSportFilter}
                        onChange={(e) => setSelectedSportFilter(e.target.value)}
                        className="font-bold text-gray-800 bg-transparent focus:outline-none"
                      >
                        <option value="All">All types</option>
                        <option value="Soccer">Soccer Turf</option>
                        <option value="Cricket">Cricket Pitch</option>
                      </select>
                    </div>

                    {/* Status filters */}
                    <div className="flex items-center space-x-2 bg-white px-3 py-1.5 border border-gray-200 rounded-xl text-xs">
                      <span className="text-gray-400">Status:</span>
                      <select 
                        value={selectedStatusFilter}
                        onChange={(e) => setSelectedStatusFilter(e.target.value)}
                        className="font-bold text-gray-800 bg-transparent focus:outline-none"
                      >
                        <option value="All">All phases</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Bookings Table data registry */}
                {filteredBookings.length === 0 ? (
                  <div className="text-center py-16 px-4 space-y-3">
                    <div className="h-14 w-14 bg-gray-100 text-gray-400 rounded-xl mx-auto flex items-center justify-center">
                      <Inbox className="h-6 w-6" />
                    </div>
                    <h4 className="text-sm font-bold text-gray-800">No Reservations Matches Filter Search</h4>
                    <p className="text-xs text-gray-400 max-w-xs mx-auto">Adjust search parameters to search across general profiles.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-100/50 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">
                          <th className="py-4 px-6">ID & Sport</th>
                          <th className="py-4 px-6">Date / Timing</th>
                          <th className="py-4 px-6">Customer Ledger Details</th>
                          <th className="py-4 px-6 text-right">Invoice Rate</th>
                          <th className="py-4 px-6">Status Codes</th>
                          <th className="py-4 px-6 text-right">Operations Override</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-xs">
                        {filteredBookings.map((b) => {
                          const isOnline = b.paymentMethod === "Online";
                          const isPaid = b.paymentStatus === "Paid";
                          const isConfirmed = b.bookingStatus === "Confirmed";
                          const isCancelled = b.bookingStatus === "Cancelled";

                          return (
                            <tr key={b.id} className="hover:bg-gray-50/50 transition">
                              <td className="py-4 px-6">
                                <span className="font-extrabold font-mono text-green-700 bg-green-50 border border-green-100 px-2.5 py-0.5 rounded-full inline-block">
                                  {b.bookingId}
                                </span>
                                <span className={`block font-extrabold mt-1 text-[11px] ${
                                  b.fieldType === "Soccer" ? "text-green-700" : "text-blue-900"
                                }`}>
                                  {b.fieldType === "Soccer" ? "⚽ Soccer turf" : "🏏 Cricket Pitch"}
                                </span>
                              </td>

                              <td className="py-4 px-6 space-y-0.5">
                                <span className="font-bold text-gray-800 block">{b.date}</span>
                                <span className="font-mono text-gray-400 font-semibold">{b.timeSlot}</span>
                              </td>

                              <td className="py-4 px-6 space-y-1">
                                <div className="font-black text-gray-900 leading-normal">{b.customer.name}</div>
                                <div className="text-[10px] text-gray-400 leading-normal font-mono">{b.customer.email} | {b.customer.phone}</div>
                              </td>

                              <td className="py-4 px-6 text-right font-bold text-sm text-gray-900 font-mono">
                                ₹{b.totalAmount}
                              </td>

                              <td className="py-4 px-6 space-y-1.5">
                                {/* Booking Confirm status */}
                                <div>
                                  {isConfirmed && <span className="inline-block bg-green-500 text-white font-extrabold text-[9px] px-2 py-0.5 rounded-full font-mono tracking-wider">● CONFIRMED</span>}
                                  {isCancelled && <span className="inline-block bg-gray-200 text-gray-600 font-extrabold text-[9px] px-2 py-0.5 rounded-full font-mono tracking-wider line-through">● CANCELLED</span>}
                                  {b.bookingStatus === "Completed" && <span className="inline-block bg-blue-600 text-white font-extrabold text-[9px] px-2 py-0.5 rounded-full font-mono tracking-wider">● COMPLETED</span>}
                                </div>
                                {/* Payment status */}
                                <div className="text-[10px] font-mono text-gray-400">
                                  <span>Pay: <strong>{b.paymentMethod}</strong></span>
                                  <span className={`block font-bold ${
                                    isPaid ? "text-green-600" : b.paymentStatus === "Refunded" ? "text-purple-600" : "text-amber-600"
                                  }`}>
                                    [{b.paymentStatus}]
                                  </span>
                                </div>
                              </td>

                              <td className="py-4 px-6 text-right">
                                {isConfirmed && (
                                  <div className="flex justify-end gap-1.5">
                                    <button
                                      type="button"
                                      disabled={processingId === b.id + "complete"}
                                      onClick={() => handleBookingAction(b.id, "complete")}
                                      className="bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold px-2.5 py-1.5 rounded-lg text-[10px] transition"
                                    >
                                      Mark Match Clean
                                    </button>
                                    <button
                                      type="button"
                                      disabled={processingId === b.id + "cancel"}
                                      onClick={() => handleBookingAction(b.id, "cancel")}
                                      className="bg-red-50 text-red-700 hover:bg-red-100 font-bold px-2.5 py-1.5 rounded-lg text-[10px] transition"
                                    >
                                      Force Refund
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            )}

            {/* -- Tab 3: Pitch Maintenance Toggles -- */}
            {activeTab === "fields" && (
              <motion.div
                key="fields-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                {fieldsList.map((f) => (
                  <div key={f.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden group">
                    <div className="relative h-48 w-full bg-zinc-800">
                      <Image 
                        src={f.image} 
                        alt={f.name} 
                        fill 
                        className="object-cover group-hover:scale-101 transition duration-500" 
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-900/30 to-transparent" />
                      <div className="absolute bottom-4 left-4 text-white">
                        <span className="text-[10px] uppercase font-bold bg-green-600 px-2 py-0.5 rounded-full font-mono">
                          {f.type} COURT UNIT
                        </span>
                        <h4 className="text-xl font-black mt-1">{f.name}</h4>
                      </div>

                      <div className="absolute top-4 right-4">
                        {f.status === "Active" ? (
                          <span className="bg-emerald-500 text-white font-black text-[9px] px-3 py-1 rounded-full uppercase tracking-wider font-mono">
                            ● Active
                          </span>
                        ) : (
                          <span className="bg-amber-500 text-zinc-900 font-black text-[9px] px-3 py-1 rounded-full uppercase tracking-wider font-mono animate-bounce flex items-center space-x-1">
                            <Wrench className="h-3 w-3 inline" />
                            <span>In Maintenance</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-6 flex justify-between items-center bg-gray-50/50">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-gray-400 block font-mono">Operations standard</span>
                        <span className="text-xs font-semibold text-gray-700 block mt-1">₹1,000/hr flat baseline fees</span>
                      </div>

                      <button
                        type="button"
                        disabled={processingId === f.id}
                        onClick={() => handleToggleFieldStatus(f.id, f.status)}
                        className={`font-black text-xs px-5 py-3 rounded-xl transition shadow active:scale-[0.98] ${
                          f.status === "Active"
                            ? "bg-amber-500 text-zinc-950 hover:bg-amber-600"
                            : "bg-green-600 text-white hover:bg-green-700"
                        }`}
                      >
                        {processingId === f.id 
                          ? "Saving state..." 
                          : f.status === "Active" 
                          ? "Take Offline (Maintenance)" 
                          : "Re-Open Turf (Active)"
                        }
                      </button>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {/* -- Tab 4: Messages Outbox simulation logs -- */}
            {activeTab === "communications" && (
              <motion.div
                key="communications-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden"
              >
                <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                  <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center space-x-2">
                    <MessageSquare className="h-4 w-4 text-green-600" />
                    <span>Communications Sandbox Logs simulation feed</span>
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Outgoing message relays filed during registration, bookings checkout, and overrides. Review actual formatted bodies here.
                  </p>
                </div>

                {notificationLogs.length === 0 ? (
                  <div className="text-center py-16 px-4">
                    <span className="text-xs text-gray-400">Communication logs queue completely empty. Try making bookings.</span>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100 uppercase">
                    {notificationLogs.map((log) => {
                      const isEmail = log.type === "Email";
                      const isSMS = log.type === "SMS";
                      const isWhatsapp = log.type === "WhatsApp";

                      return (
                        <div key={log.id} className="p-6 hover:bg-gray-50/30 transition space-y-4">
                          
                          {/* log header */}
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                            <div className="flex items-center space-x-3 text-xs">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-black font-mono tracking-widest ${
                                isEmail ? "bg-emerald-100 text-emerald-800" : isSMS ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"
                              }`}>
                                {log.type}
                              </span>
                              <span className="text-gray-400 font-mono">Receiver terminal: <strong className="text-gray-900 lowercase font-sans">{log.recipient}</strong></span>
                            </div>

                            <div className="flex items-center space-x-3 text-[10px] font-mono text-gray-400">
                              <span>Status Log: <strong className="text-green-600">{log.status}</strong></span>
                              <span>•</span>
                              <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                            </div>
                          </div>

                          {/* log body details */}
                          <div className="bg-gray-50 rounded-2xl border border-gray-100 text-[11px] p-4 text-gray-700 whitespace-pre-wrap leading-relaxed">
                            {isEmail && log.subject && (
                              <div className="border-b border-gray-200 pb-2 mb-2 font-sans font-bold text-gray-800">
                                Subject: <span className="text-green-600">{log.subject}</span>
                              </div>
                            )}
                            
                            {isEmail ? (
                              /* Safely display formatted email sandbox iframe mock or textualized HTML */
                              <div 
                                className="html-preview space-y-1 font-sans lowercase border border-zinc-200 p-4 bg-white rounded-xl overflow-x-auto select-all max-h-56 overflow-y-auto"
                                dangerouslySetInnerHTML={{ __html: log.body }}
                              />
                            ) : (
                              <div className="font-mono bg-zinc-950 p-4 text-zinc-300 rounded-xl leading-relaxed select-all">
                                {log.body}
                              </div>
                            )}
                          </div>

                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        )}

      </main>

      <Footer />
    </div>
  );
}
