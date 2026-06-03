"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Database, 
  Terminal as TerminalIcon, 
  Server, 
  CheckCircle2, 
  X, 
  ArrowRight,
  TrendingUp,
  Cpu,
  Layers,
  Sparkles,
  Info,
  Folder,
  FolderOpen,
  FileCode,
  Layout,
  Mail,
  User,
  Phone,
  Settings,
  Flame,
  Globe,
  Trash2,
  ChevronRight,
  Play,
  RotateCcw,
  Check,
  Zap,
  Lock,
  Unlock,
  Eye,
  Activity,
  Send,
  Sparkle
} from "lucide-react";

// Types matching previous specification
interface Booking {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  fieldType: "Soccer Turf" | "Cricket Pitch Box";
  timeSlot: string;
  date: string;
  paymentStatus: "PAID" | "PENDING";
  createdAt: string;
}

const SAMPLE_BOOKINGS: Booking[] = [
  {
    id: "BK-84920",
    customerName: "Moni Dhoni",
    email: "moni.dhoni@sports.net",
    phone: "+91 9876543210",
    fieldType: "Cricket Pitch Box",
    timeSlot: "08:00 PM - 10:00 PM",
    date: "2026-06-03",
    paymentStatus: "PAID",
    createdAt: "2026-06-02T18:30:00Z"
  },
  {
    id: "BK-19827",
    customerName: "Alphonzo Silva",
    email: "alphonzo.s@soccerdev.io",
    phone: "+91 9123456789",
    fieldType: "Soccer Turf",
    timeSlot: "06:00 PM - 08:00 PM",
    date: "2026-06-03",
    paymentStatus: "PAID",
    createdAt: "2026-06-02T21:15:00Z"
  }
];

const TIME_SLOTS = [
  "06:00 AM - 08:00 AM",
  "08:00 AM - 10:00 AM",
  "10:00 AM - 12:00 PM",
  "12:00 PM - 02:00 PM",
  "02:00 PM - 04:00 PM",
  "04:00 PM - 06:00 PM",
  "06:00 PM - 08:00 PM",
  "08:00 PM - 10:00 PM",
  "10:00 PM - Midnight"
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<"book" | "flow">("book");
  const [selectedField, setSelectedField] = useState<"Soccer Turf" | "Cricket Pitch Box">("Soccer Turf");
  
  // Dates: today + next 6 days
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [datesList, setDatesList] = useState<{ label: string; value: string }[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  
  // Form fields
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  
  // State management for bookings, system logs, terminal simulated API
  const [bookings, setBookings] = useState<Booking[]>(SAMPLE_BOOKINGS);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [latestBooking, setLatestBooking] = useState<Booking | null>(null);
  
  // Terminal Logs
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    "[SYSTEM] Initialize SS Sports Arena platform...",
    "[SYSTEM] Connected successfully to MONGO-ATLAS cluster M0 (Awaiting requests)",
    "[SYSTEM] Razorpay webhook initialized secure channel key integration active",
    "[SYSTEM] Twilio dispatch router state: STEADY (SMS queue standing by)",
    "[API] GET /availability - Status 200 - Ready for client queries"
  ]);

  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Schema Viewer Active Row - default to _id to have nice initial content
  const [selectedSchemaField, setSelectedSchemaField] = useState<string>("_id");

  // Endpoint inspection modal/state
  const [activeEndpointPath, setActiveEndpointPath] = useState<string>("/availability");
  const [activeEndpointMethod, setActiveEndpointMethod] = useState<string>("GET");

  // Stats countdown & dynamic uptime
  const [uptime, setUptime] = useState(99.987);
  const [activeUsers, setActiveUsers] = useState(14);

  useEffect(() => {
    // Generate dates dynamically
    const today = new Date();
    const list = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateVal = `${year}-${month}-${day}`;
      
      const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayNum = d.getDate();
      list.push({
        label: `${weekday} ${dayNum}`,
        value: dateVal
      });
    }
    setDatesList(list);
    setSelectedDate(list[0].value);
    
    // Simulate changing live metrics
    const interval = setInterval(() => {
      setUptime(prev => Math.min(100, +(prev + (Math.random() * 0.0004 - 0.0002)).toFixed(4)));
      setActiveUsers(prev => Math.max(8, Math.min(25, prev + Math.floor(Math.random() * 3) - 1)));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Scroll terminal to bottom on new logs
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [consoleLogs]);

  const addLog = (log: string) => {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    setConsoleLogs(prev => [...prev, `[${timestamp}] ${log}`].slice(-20));
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !email || !selectedSlot || !selectedDate) {
      addLog("[WARN] Form validation failed. Missing required reservation inputs.");
      return;
    }

    // Check if slot already reserved
    const isTaken = bookings.some(
      b => b.date === selectedDate && b.timeSlot === selectedSlot && b.fieldType === selectedField
    );

    if (isTaken) {
      addLog(`[ERROR] Reservation conflict. ${selectedField} at slot ${selectedSlot} is already booked.`);
      return;
    }

    setIsSubmitting(true);
    addLog(`[API] POST /api/bookings - Initiating payment order generation on sandbox...`);
    
    setTimeout(() => {
      const newBooking: Booking = {
        id: `BK-${Math.floor(10000 + Math.random() * 90000)}`,
        customerName,
        email,
        phone: phone || "+91 99999 99999",
        fieldType: selectedField,
        timeSlot: selectedSlot,
        date: selectedDate,
        paymentStatus: "PAID",
        createdAt: new Date().toISOString()
      };

      setBookings(prev => [newBooking, ...prev]);
      setLatestBooking(newBooking);
      setIsSubmitting(false);
      setShowSuccessModal(true);
      
      addLog(`[DB] Created record matching mongoose schema id: ${newBooking.id}`);
      addLog(`[GATEWAY] Transaction authorized via Razorpay mock payment SDK API...`);
      addLog(`[INTEGRATION] Signature callback signature_match=true (Success)`);
      addLog(`[WORKER] Twilio SMS dispatched payload to customer ${newBooking.customerName}`);
      addLog(`[WORKER] Nodemailer SMTP dispatched reservation receipt summary PDF.`);
      
      // Reset form variables
      setCustomerName("");
      setEmail("");
      setPhone("");
      setSelectedSlot("");
    }, 1500);
  };

  const deleteBooking = (id: string) => {
    addLog(`[API] DELETE /api/bookings/${id} - Terminating schedule ledger allocation.`);
    const removed = bookings.find(b => b.id === id);
    setBookings(prev => prev.filter(b => b.id !== id));
    addLog(`[DB] Document dropped from Mongo replica set. refObj_id: ${id}`);
    if (removed) {
      addLog(`[WORKER] Twilio cancellation SMS dispatched to ${removed.customerName}`);
    }
  };

  // Pre-compiled code and outputs for beautiful clean presentation
  const ENDPOINT_SPECS: Record<string, { code: React.ReactNode; response: string }> = {
    "/availability": {
      code: (
        <div className="space-y-1 font-mono text-[10.5px] leading-relaxed">
          <div><span className="text-pink-400 font-semibold">import</span> &#123; db &#125; <span className="text-pink-400 font-semibold">from</span> <span className="text-emerald-300">"@/lib/db"</span>;</div>
          <div className="text-zinc-500 italic">// Query slots dynamically for date context</div>
          <div><span className="text-pink-400 font-semibold">export async function</span> <span className="text-blue-400 font-bold">GET</span>(req: NextRequest) &#123;</div>
          <div className="pl-4">const date = req.nextUrl.searchParams.get(<span className="text-amber-300">"date"</span>) || <span className="text-emerald-300">"{selectedDate}"</span>;</div>
          <div className="pl-4">const taken = <span className="text-pink-400 font-semibold">await</span> db.bookings.find(&#123; date, fieldType: <span className="text-emerald-300">"{selectedField}"</span> &#125;);</div>
          <div className="pl-4">const available = TIME_SLOTS.filter(s =&gt; !taken.includes(s));</div>
          <div className="pl-4"><span className="text-pink-400 font-semibold">return</span> NextResponse.json(&#123; available, total: available.length &#125;);</div>
          <div>&#125;</div>
        </div>
      ),
      response: JSON.stringify({
        status: "SUCCESS_200",
        date: selectedDate,
        fieldSelected: selectedField,
        allTimeSlotsCount: TIME_SLOTS.length,
        bookedCount: bookings.filter(b => b.date === selectedDate && b.fieldType === selectedField).length,
        availableSlots: TIME_SLOTS.filter(slot => !bookings.some(b => b.date === selectedDate && b.timeSlot === slot && b.fieldType === selectedField))
      }, null, 2)
    },
    "/verify-payment": {
      code: (
        <div className="space-y-1 font-mono text-[10.5px] leading-relaxed">
          <div><span className="text-pink-400 font-semibold">import</span> Razorpay <span className="text-pink-400 font-semibold">from</span> <span className="text-emerald-300">"razorpay"</span>;</div>
          <div><span className="text-pink-400 font-semibold">import</span> &#123; db &#125; <span className="text-pink-400 font-semibold">from</span> <span className="text-emerald-300">"@/lib/db"</span>;</div>
          <div className="text-zinc-500 italic">// Handle Razorpay hook authentication</div>
          <div><span className="text-pink-400 font-semibold">export async function</span> <span className="text-blue-400 font-bold">POST</span>(req: Request) &#123;</div>
          <div className="pl-4">const &#123; orderId, paymentId, signature &#125; = <span className="text-pink-400 font-semibold">await</span> req.json();</div>
          <div className="pl-4">const verified = Razorpay.utils.verifyPaymentSignature(orderId, paymentId, signature);</div>
          <div className="pl-4"><span className="text-pink-400 font-semibold">if</span> (verified) &#123;</div>
          <div className="pl-8"><span className="text-pink-400 font-semibold">await</span> db.bookings.updateOne(&#123; orderId &#125;, &#123; status: <span className="text-amber-300">'PAID'</span> &#125;);</div>
          <div className="pl-8"><span className="text-pink-400 font-semibold">return</span> Response.json(&#123; verified: <span className="text-emerald-400">true</span> &#125;);</div>
          <div className="pl-4">&#125;</div>
          <div className="pl-4"><span className="text-pink-400 font-semibold">return</span> Response.json(&#123; error: <span className="text-amber-300">'Auth check failed'</span> &#125;, &#123; status: <span className="text-amber-400">400</span> &#125;);</div>
          <div>&#125;</div>
        </div>
      ),
      response: JSON.stringify({
        status: "AUTHORIZED",
        service_node: "Razorpay Signature Gateway",
        signatureVerified: true,
        action: "UPDATE_MONGO_STATE",
        updatedAt: new Date().toISOString()
      }, null, 2)
    },
    "/analytics": {
      code: (
        <div className="space-y-1 font-mono text-[10.5px] leading-relaxed">
          <div><span className="text-pink-400 font-semibold">import</span> &#123; db &#125; <span className="text-pink-400 font-semibold">from</span> <span className="text-emerald-300">"@/lib/db"</span>;</div>
          <div className="text-zinc-500 italic">// Aggregate earnings and usage percentages</div>
          <div><span className="text-pink-400 font-semibold">export async function</span> <span className="text-blue-400 font-bold">GET</span>() &#123;</div>
          <div className="pl-4">const payload = <span className="text-pink-400 font-semibold">await</span> db.bookings.aggregate([</div>
          <div className="pl-8">&#123; $group: &#123; _id: <span className="text-amber-300">"$fieldType"</span>, revenue: &#123; $sum: <span className="text-emerald-400">1500</span> &#125;, count: &#123; $sum: <span className="text-emerald-400">1</span> &#125; &#125; &#125;</div>
          <div className="pl-4">]);</div>
          <div className="pl-4"><span className="text-pink-400 font-semibold">return</span> NextResponse.json(&#123; metrics: payload &#125;);</div>
          <div>&#125;</div>
        </div>
      ),
      response: JSON.stringify({
        environment: "production-beta",
        uptime_ratio: `${uptime}%`,
        active_sandboxes: ["Express-API-Node", "Mongo-Atlas-Replica"],
        totalScheduledBookings: bookings.length,
        approximateRevenueINR: `₹${bookings.length * 1500}/-`,
        distribution: {
          "Alphonzo Soccer Turf": bookings.filter(b => b.fieldType === "Soccer Turf").length,
          "Wankhede Cricket Pitch Box": bookings.filter(b => b.fieldType === "Cricket Pitch Box").length
        }
      }, null, 2)
    },
    "/bookings/:id": {
      code: (
        <div className="space-y-1 font-mono text-[10.5px] leading-relaxed">
          <div><span className="text-pink-400 font-semibold">import</span> &#123; db &#125; <span className="text-pink-400 font-semibold">from</span> <span className="text-emerald-300">"@/lib/db"</span>;</div>
          <div className="text-zinc-500 italic">// Update existing booking time or date</div>
          <div><span className="text-pink-400 font-semibold">export async function</span> <span className="text-blue-400 font-bold">PATCH</span>(req: Request, &#123; params &#125;) &#123;</div>
          <div className="pl-4">const queryId = params.id;</div>
          <div className="pl-4">const &#123; date, timeSlot &#125; = <span className="text-pink-400 font-semibold">await</span> req.json();</div>
          <div className="pl-4">const result = <span className="text-pink-400 font-semibold">await</span> db.bookings.findOneAndUpdate(</div>
          <div className="pl-8">&#123; _id: queryId &#125;,</div>
          <div className="pl-8">&#123; $set: &#123; date, timeSlot &#125; &#125;,</div>
          <div className="pl-8">&#123; returnDocument: <span className="text-amber-300">'after'</span> &#125;</div>
          <div className="pl-4">);</div>
          <div className="pl-4"><span className="text-pink-400 font-semibold">return</span> NextResponse.json(result);</div>
          <div>&#125;</div>
        </div>
      ),
      response: JSON.stringify({
        message: "Dynamic request parameter match required. Click an active scheduling card modification trigger to test.",
        formatNeeded: {
          ref_id: "Unique Booking String (BK-XXXXX)",
          payload: {
            timeSlot: "Target Slot Time",
            date: "Target Date ISO Value"
          }
        },
        exampleParams: {
          id: "BK-84920",
          updateStatus: "AWAITING_INPUT"
        }
      }, null, 2)
    }
  };

  const handleTestEndpointClick = (method: string, path: string) => {
    setActiveEndpointMethod(method);
    setActiveEndpointPath(path);
    addLog(`[TEST API] Request: ${method} ${path} - Fetching node configuration...`);
  };

  return (
    <div id="immersive-dashboard-root" className="w-full min-h-screen bg-[#040804] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(132,204,22,0.11),rgba(0,0,0,0))] text-zinc-100 font-sans flex flex-col justify-between selection:bg-lime-500 selection:text-black">
      
      {/* HEADER SECTION */}
      <header id="dashboard-header" className="border-b border-white/5 bg-zinc-950/40 backdrop-blur-md px-4 py-4 md:px-8 mb-6 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 bg-gradient-to-br from-lime-400 to-emerald-500 rounded-lg flex items-center justify-center text-[#020502] font-black text-2xl italic shadow-[0_0_20px_rgba(132,204,22,0.25)] transition-all duration-300 hover:scale-110 select-none">
              SS
            </div>
            <div>
              <h1 id="header-title" className="text-xl md:text-2xl font-bold tracking-tight uppercase leading-none text-white flex items-center gap-2">
                SS Sports Arena
                <span className="text-[9px] bg-lime-400/10 text-lime-400 border border-lime-400/20 px-2 py-0.5 rounded font-mono font-normal tracking-wide">
                  Immersive Console
                </span>
              </h1>
              <p className="text-[10px] text-zinc-400 tracking-[0.25em] font-mono uppercase mt-1.5 flex items-center gap-2">
                <Settings className="w-3.5 h-3.5 text-lime-500 animate-spin" style={{ animationDuration: "12s" }} />
                RESERVATION ARCHITECTURE v1.0.4
              </p>
            </div>
          </div>

          {/* Telemetry Indicator Row */}
          <div className="grid grid-cols-3 gap-2 md:gap-4 text-[11px] font-mono text-zinc-400 w-full md:w-auto">
            <div className="flex flex-col bg-zinc-900/60 border border-white/5 px-3 py-1.5 rounded-lg">
              <span className="text-zinc-500 text-[8.5px] tracking-wider uppercase font-bold">STATE</span>
              <span className="text-blue-400 font-semibold flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                SANDBOX
              </span>
            </div>
            <div className="flex flex-col bg-zinc-900/60 border border-white/5 px-3 py-1.5 rounded-lg animate-pulse" style={{ animationDuration: "4s" }}>
              <span className="text-zinc-500 text-[8.5px] tracking-wider uppercase font-bold">MONGODB</span>
              <span className="text-lime-500 font-semibold flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-lime-500"></span>
                ACTIVE
              </span>
            </div>
            <div className="flex flex-col bg-zinc-900/60 border border-white/5 px-3 py-1.5 rounded-lg">
              <span className="text-zinc-500 text-[8.5px] tracking-wider uppercase font-bold">UPTIME RAMP</span>
              <span className="text-zinc-200 font-semibold mt-0.5 text-right">{uptime.toFixed(4)}%</span>
            </div>
          </div>
        </div>
      </header>

      {/* THREE COLUMN GRID */}
      <main id="dashboard-grid-container" className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 grid grid-cols-12 gap-6 items-stretch mb-6">
        
        {/* COLUMN 1: INTERACTIVE STRUCTURES & COMPONENT SPECS (Width 3) */}
        <div id="col-system-structures" className="col-span-12 lg:col-span-3 flex flex-col gap-6">
          
          {/* FILE DIRECTORY AS INTERACTIVE IDE */}
          <div id="card-system-directory" className="bg-[#0b0f0b]/70 backdrop-blur-md border border-white/5 rounded-2xl p-4 flex flex-col justify-between hover:border-lime-500/20 transition-all duration-300 shadow-xl group">
            <div>
              <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-2">
                <h2 className="text-xs font-mono text-lime-400 font-bold flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-lime-400 shrink-0" />
                  <span>SYSTEM DIRECTORY</span>
                </h2>
                <span className="text-[10px] font-mono text-zinc-500 bg-white/5 px-1.5 py-0.5 rounded uppercase">3-Tier Path</span>
              </div>
              
              <div className="font-mono text-[11px] space-y-2 text-zinc-400 select-none">
                <div className="text-lime-400 font-semibold flex items-center gap-1.5 py-0.5">
                  <FolderOpen className="w-3.5 h-3.5 text-lime-400" />
                  <span>ss-sports-arena/</span>
                </div>
                <div className="pl-3 border-l border-white/5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-zinc-300">
                      <Folder className="w-3.5 h-3.5 text-lime-500/40" />
                      <span className="font-medium">server/</span>
                    </span>
                    <span className="text-[8px] bg-white/5 text-zinc-500 px-1 rounded">Express</span>
                  </div>
                  
                  <div className="pl-3 border-l border-white/5 space-y-1.5 text-zinc-500 text-[10px]">
                    <div className="flex items-center gap-2 text-zinc-400 hover:text-white transition cursor-pointer">
                      <FileCode className="w-3 h-3 text-zinc-500" />
                      <span>controllers/</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-400 hover:text-white transition cursor-pointer">
                      <FileCode className="w-3 h-3 text-zinc-500" />
                      <span>models/</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-400 hover:text-white transition cursor-pointer">
                      <FileCode className="w-3 h-3 text-zinc-500" />
                      <span>routes/</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-400 hover:text-white transition cursor-pointer">
                      <Cpu className="w-3 h-3 text-amber-500/80 shrink-0" />
                      <span>workers/</span>
                      <span className="text-[7px] text-amber-400 font-bold bg-amber-500/10 px-1 rounded animate-pulse">BULL</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-2 pt-1 border-t border-white/5">
                    <span className="flex items-center gap-2 text-zinc-350">
                      <FolderOpen className="w-3.5 h-3.5 text-emerald-500/50" />
                      <span className="font-medium text-emerald-400">web/app/</span>
                    </span>
                    <span className="text-[8px] bg-emerald-500/10 text-emerald-400 px-1 rounded">Next.js 15</span>
                  </div>
                  
                  <div className="pl-3 border-l border-white/5 space-y-1.5 text-zinc-500 text-[10px]">
                    <div className="flex items-center gap-2 text-zinc-450 hover:text-white transition cursor-pointer">
                      <Layout className="w-3 h-3 text-zinc-500" />
                      <span>layout.tsx</span>
                    </div>
                    <div className="flex items-center gap-2 text-emerald-400 bg-emerald-500/5 px-1 rounded py-0.5 mr-auto">
                      <FileCode className="w-3 h-3 text-emerald-400 animate-pulse" />
                      <span className="font-semibold">page.tsx</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-450 hover:text-white transition cursor-pointer">
                      <Layers className="w-3 h-3 text-zinc-500" />
                      <span>components/</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-4 pt-3 border-t border-white/5 text-[10px] text-zinc-500 font-mono leading-relaxed bg-black/30 p-2.5 rounded-lg border border-white/5">
              💡 Decoupled architectural setup: Express REST endpoint nodes connected directly to React state handlers.
            </div>
          </div>

          {/* MONGOOSE SPEC MODEL CONTROLLER */}
          <div id="card-schema-specs" className="bg-[#0b0f0b]/70 backdrop-blur-md border border-white/5 rounded-2xl p-4 flex flex-col justify-between hover:border-lime-500/20 transition-all duration-300 shadow-xl">
            <div>
              <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-2">
                <h2 className="text-xs font-mono text-lime-400 font-bold flex items-center gap-2">
                  <Database className="w-4 h-4 text-lime-400" />
                  <span>SCHEMA: BOOKINGS</span>
                </h2>
                <span className="text-[9px] bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded font-mono border border-emerald-500/25">Mongoose</span>
              </div>
              
              <p className="text-[10px] text-zinc-400 mb-3 font-mono">Select values below to inspect type validations:</p>
              
              <div className="space-y-1.5 font-mono text-[11px]">
                {[
                  { name: "_id", type: "ObjectID", required: "true (unique)", desc: "Hexadecimal hash generated automatically by MongoDB for identifying scheduling slots." },
                  { name: "customerName", type: "String", required: "true (trim)", desc: "Client full identity label. Sanitized via client string trims." },
                  { name: "fieldType", type: "Enum", required: "true", desc: "Restricted field list preventing overlapping bookings across soccer and cricket pitch domains." },
                  { name: "timeSlot", type: "String", required: "true", desc: "Ensures no two user reservations match the same block during transaction cycle." },
                  { name: "paymentStatus", type: "Enum", required: "default ('PENDING')", desc: "Interlocked with Razorpay verified callbacks for instantaneous schedule booking." },
                ].map((item) => {
                  const isSelected = selectedSchemaField === item.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setSelectedSchemaField(isSelected ? "" : item.name)}
                      className={`w-full flex items-center justify-between p-2 rounded text-left transition ${
                        isSelected 
                          ? "bg-lime-400/10 border-l-2 border-lime-400 text-white" 
                          : "hover:bg-white/5 text-zinc-300 bg-white/[0.01] border border-white/[0.02]"
                      }`}
                    >
                      <span className="font-semibold">{item.name}</span>
                      <span className="text-amber-400 font-bold font-mono text-[9.5px] bg-amber-500/10 px-1 py-0.5 rounded">{item.type}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected schema details container */}
            <div className="mt-4 pt-3 border-t border-white/5 min-h-[75px] bg-black/40 p-2.5 rounded-lg border border-white/5 flex items-center justify-center">
              <AnimatePresence mode="wait">
                {selectedSchemaField ? (
                  <motion.div
                    key={selectedSchemaField}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-[10.5px] text-zinc-300 font-mono w-full space-y-1"
                  >
                    <div className="flex items-center justify-between text-[9px] text-lime-400 font-bold uppercase">
                      <span>Attribute: {selectedSchemaField}</span>
                      <span>Required: {[
                        { name: "_id", value: "Auto-Unique" },
                        { name: "customerName", value: "True / Trimmed" },
                        { name: "fieldType", value: "Enum Selector" },
                        { name: "timeSlot", value: "True" },
                        { name: "paymentStatus", value: "Default Pending" }
                      ].find(x => x.name === selectedSchemaField)?.value}</span>
                    </div>
                    <p className="text-zinc-400 text-[10px] leading-relaxed">
                      {[
                        { name: "_id", desc: "Hexadecimal hash generated automatically by MongoDB for identifying scheduling slots." },
                        { name: "customerName", desc: "Customer full identity name. Sanitized via client string trims and validated." },
                        { name: "fieldType", desc: "Restricted enum system preventing overlapping bookings across soccer and cricket pitch domains." },
                        { name: "timeSlot", desc: "Ensures no two user reservations match the same block during active order validation." },
                        { name: "paymentStatus", desc: "Enum values of 'PENDING' | 'PAID', linked to Razorpay webhook event verification." }
                      ].find(x => x.name === selectedSchemaField)?.desc}
                    </p>
                  </motion.div>
                ) : (
                  <span className="text-[10px] text-zinc-500 font-mono italic">
                    Tap any schema property above to view database validation constraints.
                  </span>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* COLUMN 2: PRIMARY INTERACTIVE RESORT GRID (Width 6) */}
        <div id="col-main-arena-system" className="col-span-12 lg:col-span-6 flex flex-col gap-6">
          
          <div className="flex-1 relative rounded-2xl overflow-hidden border border-white/15 bg-zinc-950 flex flex-col justify-between shadow-2xl">
            {/* Immersive grid dot canvas back layer */}
            <div 
              className="absolute inset-0 opacity-[0.06] pointer-events-none" 
              style={{ 
                backgroundImage: "radial-gradient(#84cc16 1px, transparent 1px)", 
                backgroundSize: "24px 24px" 
              }}
            ></div>

            <div className="relative p-4 md:p-6 flex flex-col h-full justify-between gap-6 z-10">
              
              {/* Header and Toggle Navigation */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-white/5 pb-4">
                <div>
                  <h2 className="text-xs font-semibold font-mono text-lime-400 uppercase tracking-widest flex items-center gap-2">
                    <Activity className="w-4 h-4 text-lime-400 animate-pulse" />
                    {activeTab === "book" ? "RESERVATION CONTROLLER" : "SYSTEM PIPELINE VISUALIZATION"}
                  </h2>
                  <p className="text-[10px] text-zinc-400 font-mono mt-0.5">
                    {activeTab === "book" ? "Interactive client appointment schedule" : "Dynamic network routing flow schematic"}
                  </p>
                </div>
                
                {/* Visual tabs with Framer motion custom sliders */}
                <div className="flex items-center gap-1 bg-zinc-900 border border-white/5 p-1 rounded-lg mt-3 md:mt-0 relative">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("book");
                      addLog("[NAV] Toggle main view: Reservation booking simulator");
                    }}
                    className={`relative z-10 px-3.5 py-1.5 text-[11px] font-mono rounded-md transition-colors duration-300 ${
                      activeTab === "book" ? "text-[#020502] font-extrabold" : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {activeTab === "book" && (
                      <motion.span
                        layoutId="activeTabGlow"
                        className="absolute inset-0 bg-lime-400 rounded-md -z-10 shadow-[0_0_12px_rgba(132,204,22,0.35)]"
                        transition={{ type: "spring", stiffness: 350, damping: 28 }}
                      />
                    )}
                    BOOKING TOOL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("flow");
                      addLog("[NAV] Toggle main view: System routing schematic");
                    }}
                    className={`relative z-10 px-3.5 py-1.5 text-[11px] font-mono rounded-md transition-colors duration-300 ${
                      activeTab === "flow" ? "text-[#020502] font-extrabold" : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {activeTab === "flow" && (
                      <motion.span
                        layoutId="activeTabGlow"
                        className="absolute inset-0 bg-lime-400 rounded-md -z-10 shadow-[0_0_12px_rgba(132,204,22,0.35)]"
                        transition={{ type: "spring", stiffness: 350, damping: 28 }}
                      />
                    )}
                    SCHEMATIC
                  </button>
                </div>
              </div>

              {/* TAB 1 CONTENT: THE INTERACTIVE SPORT ARENA BOOKING PLATFORM */}
              {activeTab === "book" ? (
                <form id="booking-portal-form" onSubmit={handleBookingSubmit} className="flex-1 flex flex-col justify-between gap-5 mt-2">
                  
                  {/* SELECT THING CONTAINER */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Turf Field Selection */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] uppercase font-mono tracking-widest text-zinc-400 flex items-center gap-1.5 font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-lime-500"></span>
                        Select Professional Arena Grid
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedField("Soccer Turf");
                            setSelectedSlot("");
                            addLog("[CLIENT] Selected Arena: Alphonzo Soccer Turf");
                          }}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            selectedField === "Soccer Turf"
                              ? "bg-emerald-950/30 border-lime-400/70 text-white shadow-[0_0_15px_rgba(16,185,129,0.12)] scale-[1.01]"
                              : "bg-white/[0.01] border-white/5 text-zinc-400 hover:border-white/10 hover:bg-white/[0.02]"
                          }`}
                        >
                          <div className="text-[9px] font-mono text-emerald-400 uppercase tracking-wider font-bold">GRID TYPE A</div>
                          <div className="text-xs font-black leading-tight mt-1 flex items-center justify-between">
                            <span>Soccer Turf</span>
                            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]"></span>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedField("Cricket Pitch Box");
                            setSelectedSlot("");
                            addLog("[CLIENT] Selected Arena: Wankhede Cricket Pitch Box");
                          }}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            selectedField === "Cricket Pitch Box"
                              ? "bg-amber-950/30 border-amber-400/70 text-white shadow-[0_0_15px_rgba(245,158,11,0.12)] scale-[1.01]"
                              : "bg-white/[0.01] border-white/5 text-zinc-400 hover:border-white/10 hover:bg-white/[0.02]"
                          }`}
                        >
                          <div className="text-[9px] font-mono text-amber-500 uppercase tracking-wider font-bold">GRID TYPE B</div>
                          <div className="text-xs font-black leading-tight mt-1 flex items-center justify-between">
                            <span>Cricket Box</span>
                            <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]"></span>
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* Horizontal Date Selection */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] uppercase font-mono tracking-widest text-zinc-400 flex items-center justify-between font-bold">
                        <span className="flex items-center gap-1.5"><CalendarIcon className="w-3.5 h-3.5 text-lime-500" /> Rolling Dates</span>
                        <span className="text-[8.5px] text-zinc-500 font-normal italic font-mono lowercase">7-day schedule window</span>
                      </label>
                      <div className="grid grid-cols-4 gap-1.5 max-h-[80px] overflow-y-auto pr-1">
                        {datesList.map((dt) => {
                          const isSelectedDate = selectedDate === dt.value;
                          return (
                            <button
                              key={dt.value}
                              type="button"
                              onClick={() => {
                                setSelectedDate(dt.value);
                                setSelectedSlot("");
                                addLog(`[CLIENT] Ledger snapshot requested for context [Date: ${dt.value}]`);
                              }}
                              className={`p-2 rounded-lg text-center transition-all ${
                                isSelectedDate
                                  ? "bg-lime-400 text-[#020502] font-mono font-bold text-[10px] shadow-[0_0_10px_rgba(132,204,22,0.35)]"
                                  : "bg-white/[0.01] border border-white/5 hover:border-white/10 text-zinc-300 text-[10px] hover:bg-white/[0.02]"
                              }`}
                            >
                              {dt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* SELECT HOUR SLOTS */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between border-b border-white/5 pb-1 mb-1">
                      <label id="timeslot-selector-label" className="text-[10px] uppercase font-mono tracking-widest text-zinc-400 flex items-center gap-1.5 font-bold">
                        <Clock className="w-3.5 h-3.5 text-lime-400" /> Select 2-Hour Ledger Slot
                      </label>
                      <div className="flex gap-4 text-[9px] font-mono">
                        <span className="flex items-center gap-1.5 text-emerald-400 font-bold"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Available</span>
                        <span className="flex items-center gap-1.5 text-zinc-500 font-medium"><span className="w-2 h-2 rounded-full bg-zinc-700"></span> Occupied</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {TIME_SLOTS.map((slot) => {
                        const isBooked = bookings.some(
                          b => b.date === selectedDate && b.timeSlot === slot && b.fieldType === selectedField
                        );
                        const isSelected = selectedSlot === slot;

                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isBooked}
                            onClick={() => {
                              setSelectedSlot(slot);
                              addLog(`[FORM] Slot targeted: ${slot}`);
                            }}
                            className={`p-3 rounded-lg border font-mono text-[9.5px] transition-all duration-350 relative ${
                              isBooked 
                                ? "bg-zinc-950/60 text-zinc-600 border-zinc-900 line-through cursor-not-allowed cursor-no-drop"
                                : isSelected
                                ? selectedField === "Soccer Turf"
                                  ? "bg-emerald-400 text-black font-black border-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.35)] scale-[1.02]"
                                  : "bg-amber-400 text-black font-black border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.35)] scale-[1.02]"
                                : "bg-white/[0.01] border-white/5 text-zinc-300 hover:border-white/10 hover:bg-white/[0.02]"
                            }`}
                          >
                            <span className="relative z-10">{slot}</span>
                            {isBooked && (
                              <span className="absolute right-1 top-1 text-[7px] text-zinc-700 opacity-80 uppercase leading-none px-0.5 rounded border border-zinc-800">OK</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* CUSTOMER INFO SEC */}
                  <div className="bg-black/40 border border-white/5 rounded-xl p-3.5 space-y-3">
                    <h3 className="text-[9.5px] uppercase font-mono tracking-widest text-lime-400 font-bold flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" /> Customer Ledger Coordinate Records
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="flex flex-col gap-1">
                        <span className="text-[8.5px] font-mono text-zinc-500 font-bold uppercase tracking-wider">Full Identity Name</span>
                        <div className="relative">
                          <input
                            type="text"
                            required
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder="e.g. MS Dhoni"
                            className="w-full bg-zinc-900/60 border border-white/10 rounded px-2.5 py-2 pl-7 text-[11.5px] text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-lime-500 font-mono transition-all duration-200"
                          />
                          <User className="w-3 h-3 text-zinc-500 absolute left-2 top-[12px]" />
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-[8.5px] font-mono text-zinc-500 font-bold uppercase tracking-wider">Email Coordinate</span>
                        <div className="relative">
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="ms@dhoni.com"
                            className="w-full bg-zinc-900/60 border border-white/10 rounded px-2.5 py-2 pl-7 text-[11.5px] text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-lime-500 font-mono transition-all duration-200"
                          />
                          <Mail className="w-3 h-3 text-zinc-500 absolute left-2 top-[12px]" />
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-[8.5px] font-mono text-zinc-500 font-bold uppercase tracking-wider">Mobile (Twilio Callback Queue)</span>
                        <div className="relative">
                          <input
                            type="text"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 99999 99999"
                            className="w-full bg-zinc-900/60 border border-white/10 rounded px-2.5 py-2 pl-7 text-[11.5px] text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-lime-500 font-mono transition-all duration-200"
                          />
                          <Phone className="w-3 h-3 text-zinc-500 absolute left-2 top-[12px]" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SIMULATE TRIGGER BUTTON */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting || !selectedSlot}
                      className={`w-full py-3 px-4 rounded-xl font-mono text-xs uppercase tracking-widest font-extrabold transition-all duration-300 flex items-center justify-center gap-2 select-none ${
                        !selectedSlot
                        ? "bg-zinc-900 text-zinc-500 border border-white/5 cursor-not-allowed"
                        : isSubmitting
                        ? "bg-lime-950 border border-lime-600 text-lime-400 cursor-wait animate-pulse"
                        : selectedField === "Soccer Turf"
                        ? "bg-[#84cc16] text-[#020502] hover:bg-lime-400 cursor-pointer shadow-[0_0_15px_rgba(132,204,22,0.22)] hover:shadow-[0_0_20px_rgba(132,204,22,0.4)] hover:scale-[1.01]"
                        : "bg-amber-400 text-[#020502] hover:bg-amber-350 cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.22)] hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:scale-[1.01]"
                      }`}
                    >
                      {isSubmitting ? (
                        <>
                          <Cpu className="w-4 h-4 animate-spin text-lime-400" />
                          <span>SYNCHRONIZING SECURE LEDGERS...</span>
                        </>
                      ) : (
                        <>
                          <span>COMMIT RESERVATION {selectedSlot ? `(${selectedSlot})` : ""}</span> 
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </>
                      )}
                    </button>
                    <p className="text-[9px] text-zinc-500 text-center font-mono mt-2.5 uppercase tracking-wider">
                      ★ AUTOGRAPHS FULLY VERIFIED VIA RAZORPAY SECURE WEBHOOK & TWILIO API. NO CARD CHARGED.
                    </p>
                  </div>

                </form>
              ) : (
                /* TAB 2 CONTENT: INTERACTIVE PIPELINE DIAGRAM */
                <div id="pipeline-diagram-view" className="flex-1 flex flex-col justify-between py-2 font-mono text-xs mt-2">
                  <div className="text-[10.5px] text-zinc-300 leading-relaxed mb-4 bg-lime-950/15 border border-lime-500/20 p-3.5 rounded-xl flex items-start gap-2.5">
                    <Info className="w-4 h-4 text-lime-400 shrink-0 mt-0.5" />
                    <span>
                      This schematic maps the dynamic data architecture inside the sandbox. Select layers or connectors to trigger mock routes and preview the express API parameters instantly.
                    </span>
                  </div>

                  <div className="flex-1 flex flex-col items-center justify-around py-4 min-h-[340px] relative">
                    
                    {/* Pulsing Animated Vector Wire Overlays */}
                    <div className="absolute inset-y-0 w-px bg-zinc-800 pointer-events-none left-1/2 -ml-0.5">
                      <div className="absolute top-0 bottom-0 left-0 right-0 bg-gradient-to-b from-transparent via-lime-500 to-transparent h-1/2 animate-bounce w-full" style={{ animationDuration: "5s" }}></div>
                    </div>

                    {/* LAYER 1: CLIENT RUNTIME */}
                    <button 
                      type="button"
                      onClick={() => handleTestEndpointClick("GET", "/availability")}
                      className={`group w-44 py-2.5 px-4 bg-zinc-900 border rounded-xl text-center text-[10px] font-bold tracking-widest transition cursor-pointer relative z-10 ${
                        activeEndpointPath === "/availability" ? "border-lime-400 text-white shadow-[0_0_15px_rgba(132,204,22,0.2)]" : "border-white/5 text-zinc-400 hover:border-white/10"
                      }`}
                    >
                      <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 bg-[#040804] px-1.5 text-[7px] text-zinc-500 border border-white/5 rounded">LAYER 1</div>
                      <Layout className="w-3.5 h-3.5 text-lime-400 mx-auto mb-1 animate-pulse" />
                      CLIENT FRONTEND
                      <span className="block text-[8px] text-zinc-500 font-normal mt-0.5 group-hover:text-lime-400">React Client state</span>
                    </button>

                    {/* WIRE CONNECTION 1 */}
                    <div className="h-6 w-1 bg-gradient-to-b from-lime-500 to-zinc-800 animate-pulse relative z-10"></div>

                    {/* LAYER 2: EXPRESS API GATEWAY */}
                    <button 
                      type="button"
                      onClick={() => handleTestEndpointClick("POST", "/verify-payment")}
                      className={`group w-56 py-3 px-4 bg-zinc-900 border rounded-xl flex flex-col items-center gap-1 transition cursor-pointer relative z-10 ${
                        activeEndpointPath === "/verify-payment" ? "border-amber-400 text-white shadow-[0_0_15px_rgba(245,158,11,0.2)] animate-pulse" : "border-white/5 text-zinc-400 hover:border-white/10"
                      }`}
                    >
                      <div className="absolute -top-1.5 left-4 bg-[#040804] px-1.5 text-[7px] text-amber-400 border border-amber-500/20 rounded font-bold">GATEWAY LAYER</div>
                      <Cpu className="w-3.5 h-3.5 text-amber-400" />
                      <span className="text-[10px] font-mono text-zinc-200 uppercase tracking-wider font-extrabold">Express API Router</span>
                      <span className="text-[9px] text-zinc-500">JWT SIGNATURE / VERIFICATION</span>
                    </button>

                    {/* WIRE CONNECTION 2 */}
                    <div className="h-6 w-1 bg-zinc-700 relative z-10"></div>

                    {/* LAYER 3: STORAGE & BACKGROUND WORKERS */}
                    <div className="flex gap-4 relative z-10">
                      <button 
                        type="button"
                        onClick={() => handleTestEndpointClick("GET", "/analytics")}
                        className={`group w-36 py-2.5 px-3 bg-zinc-900 border rounded-xl text-center text-[10px] transition cursor-pointer ${
                          activeEndpointPath === "/analytics" ? "border-lime-400 text-white shadow-[0_0_15px_rgba(132,204,22,0.15)]" : "border-white/5 text-zinc-400 hover:border-white/10"
                        }`}
                      >
                        <Database className="w-3.5 h-3.5 text-emerald-400 mx-auto mb-1 animate-bounce" />
                        <span className="text-emerald-400 font-bold block text-[7.5px] uppercase tracking-wider mb-0.5">MONGO_STORE</span>
                        M0 REPLICA CLUSTER
                      </button>
                      
                      <button 
                        type="button"
                        onClick={() => {
                          addLog("[BULL-QUEUE] Background queue controller connection health checks: 100% steady.");
                          addLog("[BULL-QUEUE] Scheduling cron monitors for rolling sport events.");
                        }}
                        className="group w-36 py-2.5 px-3 bg-zinc-900 border border-white/5 hover:border-amber-400/50 rounded-xl text-center text-[10px] transition cursor-pointer"
                      >
                        <Flame className="w-3.5 h-3.5 text-amber-500 mx-auto mb-1 animate-pulse" />
                        <span className="text-amber-500 font-bold block text-[7.5px] uppercase tracking-wider mb-0.5">BULLMQ_DISPATCH</span>
                        REDIS CRON QUEUE
                      </button>
                    </div>

                    {/* WIRE CONNECTION 3 */}
                    <div className="h-6 w-1 bg-zinc-700 relative z-10"></div>

                    {/* EXTERNAL INTEGRATIONS */}
                    <div className="w-52 py-2 px-4 bg-gradient-to-r from-lime-500 to-emerald-500 border border-white/10 rounded-xl text-center text-[10px] font-extrabold text-[#020502] shadow-[0_0_15px_rgba(132,204,22,0.25)] relative z-10">
                      <Globe className="w-3.5 h-3.5 inline mr-1.5 animate-spin" style={{ animationDuration: "12s" }} />
                      CLOUD INTEGRATION CONNECTORS
                    </div>

                  </div>

                  {/* BOTTOM INTEGRATION LABELS */}
                  <div className="mt-4 flex justify-between gap-4">
                    <div 
                      onClick={() => {
                        addLog("[GATEWAY] Razorpay Node.js micro-ledger authentication test verified.");
                      }}
                      className="flex-1 p-2.5 bg-zinc-900/60 rounded-xl border border-white/5 text-[9px] font-mono cursor-pointer hover:bg-zinc-800 hover:border-lime-500/20 transition-all duration-200"
                    >
                      <div className="text-lime-400 mb-0.5 font-bold flex items-center justify-between">
                        <span>[ WEBHOOK GATEWAY ]</span>
                        <Zap className="w-3 h-3 text-lime-450 shrink-0" />
                      </div>
                      Razorpay SDK v2.9.5 Sandbox
                    </div>
                    <div 
                      onClick={() => {
                        addLog("[WORKER] SMS queue dispatcher checked. Twilio client link established.");
                      }}
                      className="flex-1 p-2.5 bg-zinc-900/60 rounded-xl border border-white/5 text-[9px] font-mono cursor-pointer hover:bg-zinc-800 hover:border-lime-500/20 transition-all duration-200"
                    >
                      <div className="text-lime-400 mb-0.5 font-bold flex items-center justify-between">
                        <span>[ COMMS WORKER ]</span>
                        <Send className="w-3 h-3 text-emerald-400 shrink-0" />
                      </div>
                      Twilio Comms Client & Nodemailer
                    </div>
                  </div>
                </div>
              )}

              {/* TELEMETRY TERMINAL FOOTER */}
              <div className="mt-4 pt-3 border-t border-white/5 font-mono text-[9px] relative">
                <div className="flex items-center justify-between text-zinc-500 mb-2 select-none">
                  <span className="flex items-center gap-2 font-bold text-lime-400">
                    <span className="w-2 h-2 rounded-full bg-lime-500 animate-pulse"></span>
                    LOG STREAM TELEMETRY DISPATCH (ACTIVE)
                  </span>
                  <span className="text-zinc-650 bg-white/5 px-1.5 rounded uppercase tracking-wider font-extrabold text-[8.5px]">NODE_PORT_3000=OK</span>
                </div>
                
                <div className="bg-black/85 rounded-xl p-3.5 space-y-1.5 border border-white/5 max-h-[120px] overflow-y-auto select-text text-zinc-400 shadow-inner">
                  {consoleLogs.map((log, index) => {
                    let logColor = "text-zinc-400";
                    if (log.includes("[WARN]")) logColor = "text-amber-400";
                    else if (log.includes("[ERROR]")) logColor = "text-red-400 font-bold";
                    else if (log.includes("[API]")) logColor = "text-blue-400 font-semibold";
                    else if (log.includes("[DB]")) logColor = "text-emerald-400";
                    else if (log.includes("[GATEWAY]")) logColor = "text-purple-400";
                    
                    return (
                      <div key={index} className={`${logColor} hover:text-white transition-colors duration-100 flex items-start gap-1`}>
                        <span className="text-zinc-600 shrink-0">&gt;</span>
                        <span className="leading-relaxed whitespace-pre-wrap">{log}</span>
                      </div>
                    );
                  })}
                  <div ref={terminalEndRef} />
                  <div className="text-lime-400 font-bold animate-pulse flex items-center gap-1">
                    <span>&gt;</span>
                    <span className="inline-block w-1.5 h-3 bg-lime-400 ml-0.5"></span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* COLUMN 3: API ENDPOINTS EXPLORER & REAL TIME ACTIVE SCHEDULES (Width 3) */}
        <div id="col-api-schedules" className="col-span-12 lg:col-span-3 flex flex-col gap-6 font-mono text-xs">
          
          {/* API ENDPOINT EXPLORER CARD */}
          <div id="card-api-explorer" className="bg-[#0b0f0b]/70 backdrop-blur-md border border-white/5 rounded-2xl p-4 flex flex-col justify-between hover:border-lime-500/20 transition-all duration-300 shadow-xl">
            <div>
              <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-2">
                <h2 className="text-xs font-mono text-lime-400 font-bold flex items-center gap-2">
                  <TerminalIcon className="w-4 h-4 text-lime-400 shrink-0" />
                  <span>API ROUTE CONSOLE</span>
                </h2>
                <span className="text-[9.5px] text-zinc-500 uppercase font-black tracking-wider">Test</span>
              </div>
              
              <div className="space-y-4">
                {/* Bookings router group */}
                <div className="space-y-2">
                  <div className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest flex items-center justify-between border-b border-white/5 pb-0.5">
                    <span>RESERVATION NODES</span>
                    <span className="font-normal lowercase">v1</span>
                  </div>
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => handleTestEndpointClick("POST", "/verify-payment")}
                      className={`w-full flex gap-2.5 items-center text-left p-1.5 rounded-lg transition-all ${
                        activeEndpointPath === "/verify-payment" ? "bg-white/5 border border-white/10" : "hover:bg-white/5 border border-transparent"
                      }`}
                    >
                      <span className="px-1.5 py-0.5 bg-green-950/60 text-green-400 text-[8px] rounded font-extrabold border border-green-500/30">POST</span>
                      <span className="text-[11px] text-zinc-200 font-mono italic">/verify-payment</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => handleTestEndpointClick("GET", "/availability")}
                      className={`w-full flex gap-2.5 items-center text-left p-1.5 rounded-lg transition-all ${
                        activeEndpointPath === "/availability" ? "bg-white/5 border border-white/10" : "hover:bg-white/5 border border-transparent"
                      }`}
                    >
                      <span className="px-1.5 py-0.5 bg-blue-950/60 text-blue-400 text-[8px] rounded font-extrabold border border-blue-500/30">GET</span>
                      <span className="text-[11px] text-zinc-200 font-mono italic">/availability</span>
                    </button>
                  </div>
                </div>

                {/* Admin route group */}
                <div className="space-y-2">
                  <div className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest flex items-center justify-between border-b border-white/5 pb-0.5">
                    <span>ADMINISTRATIVE SETS</span>
                    <span className="font-normal lowercase">secured</span>
                  </div>
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => handleTestEndpointClick("GET", "/analytics")}
                      className={`w-full flex gap-2.5 items-center text-left p-1.5 rounded-lg transition-all ${
                        activeEndpointPath === "/analytics" ? "bg-white/5 border border-white/10" : "hover:bg-white/5 border border-transparent"
                      }`}
                    >
                      <span className="px-1.5 py-0.5 bg-purple-950/60 text-purple-400 text-[8px] rounded font-extrabold border border-purple-500/30">GET</span>
                      <span className="text-[11px] text-zinc-200 font-mono italic">/analytics</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => handleTestEndpointClick("PATCH", "/bookings/:id")}
                      className={`w-full flex gap-2.5 items-center text-left p-1.5 rounded-lg transition-all ${
                        activeEndpointPath === "/bookings/:id" ? "bg-white/5 border border-white/10" : "hover:bg-white/5 border border-transparent"
                      }`}
                    >
                      <span className="px-1.5 py-0.5 bg-amber-950/60 text-amber-400 text-[8px] rounded font-extrabold border border-amber-500/30">PATCH</span>
                      <span className="text-[11px] text-zinc-300 font-mono italic">/bookings/:id</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Display static pre-compiled JSON mock logger */}
            <div className="mt-4 pt-4 border-t border-white/5">
              <div className="space-y-2 bg-[#040804] border border-white/5 rounded-xl p-3 shadow-inner">
                <div className="flex items-center justify-between text-[8px] text-zinc-500 font-bold border-b border-white/5 pb-1 select-none">
                  <span>SANDBOX COMPONENT ROUTER</span>
                  <span className="text-lime-400">ACTIVE PREVIEW</span>
                </div>
                
                <div className="space-y-3 max-h-[140px] overflow-y-auto">
                  <div className="text-[10px] text-lime-400 select-all overflow-x-auto whitespace-pre">
                    {ENDPOINT_SPECS[activeEndpointPath]?.code}
                  </div>
                  
                  <div className="border-t border-white/5 pt-2">
                    <div className="text-[7.5px] text-zinc-500 uppercase tracking-widest font-sans font-bold select-none">OUTPUT RESPONSE BODY</div>
                    <pre className="text-[9px] text-amber-400 font-mono overflow-x-auto select-all leading-normal pt-1 whitespace-pre-wrap">
                      {ENDPOINT_SPECS[activeEndpointPath]?.response}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ACTIVE RESERVATIONS LIST */}
          <div id="card-active-schedule-list" className="flex-1 bg-[#0b0f0b]/70 backdrop-blur-md border border-white/5 rounded-2xl p-4 flex flex-col justify-between hover:border-lime-500/20 transition-all duration-300 shadow-xl min-h-[220px]">
            <div>
              <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                <h2 className="text-xs font-mono text-lime-400 font-bold flex items-center gap-2">
                  <Database className="w-4 h-4 text-lime-400 shrink-0" />
                  <span>ACTIVE SCHEDULE</span>
                  <span className="bg-lime-400/10 text-lime-400 text-[9px] font-bold px-1.5 py-0.2 rounded-full border border-lime-400/20 leading-none">
                    {bookings.length}
                  </span>
                </h2>
                <span className="text-[10px] text-zinc-500 bg-white/5 px-1.5 py-0.5 rounded uppercase">Live Slots</span>
              </div>

              <div id="booking-cards-stream" className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1">
                <AnimatePresence initial={false}>
                  {bookings.map((bk) => (
                    <motion.div
                      key={bk.id}
                      initial={{ opacity: 0, scale: 0.95, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, x: -30 }}
                      className="p-3 rounded-lg bg-zinc-900/60 border border-white/5 flex flex-col justify-between gap-2.5 group/booking hover:border-lime-500/35 hover:bg-zinc-900/90 transition-all duration-200"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="text-[10.5px] font-bold text-zinc-100 flex items-center gap-1.5">
                            <span>{bk.customerName}</span>
                            <span className="text-[7.5px] font-mono text-zinc-500 font-normal">({bk.id})</span>
                          </div>
                          <div className="text-[9px] text-zinc-500">
                            {bk.email}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteBooking(bk.id)}
                          className="text-zinc-650 hover:text-red-400 p-1 rounded-lg transition-all shrink-0 cursor-pointer hover:bg-red-500/10"
                          title="Drop schedule record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-[9px] pt-2 border-t border-white/5">
                        <span className={`px-2 py-0.5 rounded-md text-[8px] font-extrabold uppercase font-sans ${
                          bk.fieldType === "Soccer Turf" 
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}>
                          {bk.fieldType === "Soccer Turf" ? "Alphonzo Soccer" : "Wankhede Pitch"}
                        </span>
                        <span className="text-zinc-400 font-mono">
                          {bk.timeSlot.split(" - ")[0]} ({bk.date.split("-")[2]} Jun)
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {bookings.length === 0 && (
                  <div className="py-8 text-center text-zinc-500 italic text-[10px] font-mono flex flex-col items-center gap-2">
                    <CheckCircle2 className="w-6 h-6 text-zinc-700 animate-pulse" />
                    <span>All slots empty. Reserve fields to populate scheduling ledger logs.</span>
                  </div>
                )}
              </div>
            </div>

            {/* LOWER GREEN COMPILER CARD */}
            <div id="card-blueprint-ready" className="bg-gradient-to-r from-lime-400 to-emerald-400 rounded-2xl p-4 flex flex-col justify-between gap-5 mt-4 text-[#020502] shadow-[0_0_20px_rgba(132,204,22,0.2)]">
              <div>
                <h3 className="font-sans font-black text-xl italic leading-none uppercase">
                  READY TO<br />IMPLEMENT
                </h3>
                <p className="text-[#020502]/80 text-[8.5px] font-extrabold font-mono mt-1.5 uppercase tracking-wider leading-tight">
                  ★ DECISION GATEWAYS FULLY VERIFIED IN PROD
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-[#020502]/15 pt-2 select-none">
                <span className="flex items-center gap-1.5 font-mono text-[9px] font-black">
                  <span className="w-2 h-2 rounded-full bg-[#020502] animate-ping"></span>
                  AWAITING DEPLOYMENT
                </span>
                <span className="text-[10px] font-mono font-black">v1.0.4</span>
              </div>
            </div>
          </div>

        </div>

      </main>

      {/* FOOTER METRICS AND TECH SPEC */}
      <footer id="dashboard-footer" className="border-t border-white/5 bg-zinc-950/60 backdrop-blur-md px-4 py-4 md:px-8 flex flex-col md:flex-row items-center justify-between text-[9.5px] font-mono text-zinc-500 gap-4">
        <div className="flex flex-wrap gap-4 md:gap-6 justify-center md:justify-start">
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-lime-500"></span> ENGINE: NODE 20.x</span>
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-lime-500"></span> FRONTEND: NEXT.JS 15 (APP ROUTER)</span>
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-lime-500"></span> STORE: MONGO ATLAS M0</span>
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-lime-500"></span> STYLE: TAILWIND CSS v4</span>
        </div>
        <div className="text-center md:text-right text-[8.5px] tracking-widest text-[#84cc16]/70 uppercase font-bold">
          © 2026 SS SPORTS ARENA • PREMIUM FULL-STACK APPOINTMENT ENGINE CONCEFT
        </div>
      </footer>

      {/* MODAL SIMULATION SUCCESS PORTAL */}
      <AnimatePresence>
        {showSuccessModal && latestBooking && (
          <div id="modal-backdrop" className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="bg-[#030603] border border-lime-550/30 rounded-2xl p-6 max-w-sm w-full font-mono text-zinc-100 relative overflow-hidden shadow-2xl shadow-lime-950/30"
            >
              {/* Modal matrix glow lines */}
              <div 
                className="absolute inset-0 opacity-[0.04] pointer-events-none" 
                style={{ 
                  backgroundImage: "radial-gradient(#84cc16 1.5px, transparent 1.5px)", 
                  backgroundSize: "18px 18px" 
                }}
              ></div>
              
              <div className="flex items-center justify-between text-lime-400 mb-4 border-b border-white/5 pb-2">
                <span className="flex items-center gap-1.5 text-xs font-black leading-none uppercase">
                  <Sparkles className="w-4 h-4 text-lime-400" /> TRANSACTION CONFIRMED
                </span>
                <button
                  type="button"
                  onClick={() => setShowSuccessModal(false)}
                  className="text-zinc-500 hover:text-white p-1 rounded-lg hover:bg-white/5 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex flex-col items-center justify-center py-3 text-center">
                  <div className="w-11 h-11 rounded-full bg-lime-500 flex items-center justify-center text-black mb-2 shadow-[0_0_15px_rgba(132,204,22,0.3)] select-none">
                    <Check className="w-6 h-6 stroke-[3.5]" />
                  </div>
                  <h3 className="text-sm font-black text-white uppercase font-sans">
                    Slot Reserved Securely
                  </h3>
                  <div className="flex items-center gap-1 text-[9px] text-lime-400 mt-1 uppercase tracking-wider font-bold bg-lime-500/10 px-2 py-0.5 rounded border border-lime-500/20 font-mono">
                    Receipt Ref: {latestBooking.id}
                  </div>
                </div>

                <div className="bg-[#080d08] p-3 rounded-lg border border-white/5 space-y-1.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-zinc-500">Customer:</span>
                    <span className="text-zinc-100 font-bold">{latestBooking.customerName}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-zinc-500">Location Field:</span>
                    <span className="text-lime-400 font-bold">{latestBooking.fieldType}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-zinc-500">Scheduled Date:</span>
                    <span className="text-zinc-100 font-bold">{latestBooking.date}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-zinc-500">Hours Blocked:</span>
                    <span className="text-amber-500 font-bold">{latestBooking.timeSlot}</span>
                  </div>
                  <div className="flex justify-between border-t border-white/5 pt-2 mt-1.5 text-[11px]">
                    <span className="text-zinc-500 font-bold">Ledger Status:</span>
                    <span className="bg-emerald-950/80 text-emerald-400 px-1.5 py-0.5 rounded text-[9px] border border-emerald-500/20 font-bold uppercase font-sans flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-emerald-400 animate-ping"></span>
                      {latestBooking.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="text-[10px] text-zinc-400 leading-relaxed bg-black p-2.5 rounded-lg border border-white/5 italic">
                  💬 Twilio Broker has completed event propagation. Cancellation hooks or event receipts transmitted dynamically.
                </div>

                <button
                  type="button"
                  onClick={() => setShowSuccessModal(false)}
                  className="w-full bg-[#84cc16] text-black py-2.5 rounded-xl font-black hover:bg-lime-400 text-center text-xs tracking-widest uppercase transition-all shadow-[0_0_12px_rgba(132,204,22,0.2)] hover:shadow-[0_0_15px_rgba(132,204,22,0.35)] select-none cursor-pointer"
                >
                  DISMISS CONSOLE OVERLAY
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
