import { NextRequest, NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";

export async function GET(req: NextRequest) {
  try {
    const fields = await dbStore.getFields();
    return NextResponse.json({ success: true, fields });
  } catch (err: any) {
    console.error("Fields API error:", err);
    return NextResponse.json(
      { error: "Failed to load fields." },
      { status: 500 }
    );
  }
}
