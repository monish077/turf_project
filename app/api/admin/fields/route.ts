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

export async function POST(req: NextRequest) {
  try {
    const isAdmin = await isAuthorizedAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: "Access Forbidden." }, { status: 403 });
    }

    const { id, status } = await req.json();

    if (!id || !status || (status !== "Active" && status !== "Maintenance")) {
      return NextResponse.json(
        { error: "Invalid parameters. Please supply target 'id' and 'status' ('Active'|'Maintenance')." },
        { status: 400 }
      );
    }

    const updatedField = await dbStore.toggleFieldStatus(id, status);

    if (updatedField) {
      console.log(`🏟️ Field '${updatedField.name}' status toggled to: ${status}`);
      return NextResponse.json({ success: true, field: updatedField });
    }

    return NextResponse.json({ error: "Target field not found." }, { status: 404 });

  } catch (err: any) {
    console.error("Admin toggle field error:", err);
    return NextResponse.json({ error: "Field state updates failed." }, { status: 500 });
  }
}
