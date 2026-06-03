import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    cookieStore.delete("token");

    return NextResponse.json({
      success: true,
      message: "Successfully logged out from session."
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Logout failed: " + err.message },
      { status: 500 }
    );
  }
}
