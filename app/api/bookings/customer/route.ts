import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { dbStore } from "@/lib/db-store";
import { verifyToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: "Session expired." }, { status: 401 });
    }

    const bookings = await dbStore.findBookingsByCustomer(decoded.userId);
    return NextResponse.json({ success: true, bookings });

  } catch (err: any) {
    console.error("GET customer bookings API error:", err);
    return NextResponse.json({ error: "Failed to load matches." }, { status: 500 });
  }
}
