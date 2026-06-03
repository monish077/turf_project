import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { dbStore } from "@/lib/db-store";
import { verifyToken } from "@/lib/auth";

// Secure Admin Role Check
async function isAuthorizedAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return false;

  const decoded = verifyToken(token);
  return decoded !== null && decoded.role === "admin";
}

export async function GET(req: NextRequest) {
  try {
    const isAdmin = await isAuthorizedAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 403 });
    }

    const bookings = await dbStore.getBookings();
    const users = await dbStore.getUsers();

    // 1. Calculate Core KPIs
    const totalBookingsCount = bookings.length;
    const activeBookings = bookings.filter(b => b.bookingStatus === "Confirmed");
    
    // Revenue from paid or pending cash (that aren't cancelled)
    const validBookingsForRevenue = bookings.filter(b => b.bookingStatus !== "Cancelled");
    const totalRevenue = validBookingsForRevenue.reduce((sum, b) => {
      // If refunded, don't count in net revenue, or subtract it
      if (b.paymentStatus === "Refunded") return sum;
      return sum + b.totalAmount;
    }, 0);

    const paidRevenue = bookings
      .filter(b => b.paymentStatus === "Paid")
      .reduce((sum, b) => sum + b.totalAmount, 0);

    const pendingRevenueCount = bookings
      .filter(b => b.paymentStatus === "Pending" && b.bookingStatus !== "Cancelled")
      .reduce((sum, b) => sum + b.totalAmount, 0);

    const customerCount = users.filter(u => u.role === "customer").length;

    // Occupancy Rate (Booked slots vs maximum potential capacity)
    // Assumes slots are active 6:00 AM to 10:00 PM (16 slots per day per turf)
    // Combined potential capacity of 2 turfs = 32 slots per day.
    // Calculate occupancy rate over the unique active booked dates
    const uniqueDates = Array.from(new Set(bookings.map(b => b.date)));
    const totalPossibleSlots = (uniqueDates.length || 1) * 32;
    const totalReservedSlotsCount = bookings.filter(b => b.bookingStatus === "Confirmed").length;
    const occupancyRatePercentage = Math.round((totalReservedSlotsCount / totalPossibleSlots) * 100) || 0;

    // 2. Sport Preference Breakdown (Soccer vs Cricket ratio)
    const soccerCount = bookings.filter(b => b.fieldType === "Soccer" && b.bookingStatus !== "Cancelled").length;
    const cricketCount = bookings.filter(b => b.fieldType === "Cricket" && b.bookingStatus !== "Cancelled").length;

    // 3. Weekly Revenue Timeline (Recharts format)
    // Gather bookings of past 7 days
    const past7DaysDataMap: Record<string, { dateLabel: string; revenue: number; bookings: number }> = {};
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split("T")[0]; // YYYY-MM-DD
      const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
      past7DaysDataMap[key] = { dateLabel: `${weekday} (${d.getDate()})`, revenue: 0, bookings: 0 };
    }

    bookings.forEach(b => {
      if (past7DaysDataMap[b.date]) {
        past7DaysDataMap[b.date].bookings += 1;
        if (b.paymentStatus === "Paid" || (b.paymentStatus === "Pending" && b.bookingStatus === "Confirmed")) {
          past7DaysDataMap[b.date].revenue += b.totalAmount;
        }
      }
    });

    const weeklyTimeline = Object.keys(past7DaysDataMap)
      .sort()
      .map(key => ({
        name: past7DaysDataMap[key].dateLabel,
        revenue: past7DaysDataMap[key].revenue,
        bookings: past7DaysDataMap[key].bookings
      }));

    // 4. Booking status ratios
    const completedCount = bookings.filter(b => b.bookingStatus === "Completed").length;
    const confirmedCount = bookings.filter(b => b.bookingStatus === "Confirmed").length;
    const cancelledCount = bookings.filter(b => b.bookingStatus === "Cancelled").length;

    return NextResponse.json({
      success: true,
      kpis: {
        totalRevenue,
        paidRevenue,
        pendingRevenueCount,
        totalBookingsCount,
        activeBookingsCount: activeBookings.length,
        customerCount,
        occupancyRate: occupancyRatePercentage
      },
      distribution: [
        { name: "Soccer Turf", value: soccerCount, color: "#16a34a" },
        { name: "Cricket Pitch", value: cricketCount, color: "#172554" }
      ],
      statusRatios: [
        { name: "Completed", value: completedCount },
        { name: "Active Confirmed", value: confirmedCount },
        { name: "Cancelled / Refunded", value: cancelledCount }
      ],
      weeklyTimeline
    });

  } catch (err: any) {
    console.error("GET analytics aggregation error:", err);
    return NextResponse.json({ error: "Failed to compile analytical data." }, { status: 500 });
  }
}
