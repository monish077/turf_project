import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { dbStore } from "@/lib/db-store";
import { comparePassword, signToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Please enter both Email and Password." },
        { status: 400 }
      );
    }

    // Find user
    const user = await dbStore.findUserByEmail(email);
    if (!user) {
      return NextResponse.json(
        { error: "Invalid login credentials. Profile not found." },
        { status: 400 }
      );
    }

    // Compare Password
    const isMatched = comparePassword(password, user.passwordHash);
    if (!isMatched) {
      return NextResponse.json(
        { error: "Invalid login credentials. Incorrect password." },
        { status: 400 }
      );
    }

    // Sign session Token
    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name
    });

    // Set HttpOnly cookie
    const cookieStore = await cookies();
    cookieStore.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7 // 1 week
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });

  } catch (err: any) {
    console.error("Login endpoint error:", err);
    return NextResponse.json(
      { error: "An error occurred during sign-in. Details: " + err.message },
      { status: 500 }
    );
  }
}
