import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getNotificationLogs } from "@/lib/notifier";
import { verifyToken } from "@/lib/auth";

async function checkAdminAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return false;

  const decoded = verifyToken(token);
  return decoded !== null && decoded.role === "admin";
}

export async function GET(req: NextRequest) {
  try {
    const isAdmin = await checkAdminAuth();
    if (!isAdmin) {
      return NextResponse.json({ error: "Access Forbidden." }, { status: 403 });
    }

    const logs = getNotificationLogs();
    return NextResponse.json({ success: true, logs });

  } catch (err: any) {
    console.error("GET administrative notification logs error:", err);
    return NextResponse.json({ error: "Failed to load communication logs." }, { status: 500 });
  }
}
