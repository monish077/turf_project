import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { dbStore } from "@/lib/db-store";
import { hashPassword, signToken } from "@/lib/auth";
import { queueNotification } from "@/lib/notifier";

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, password } = await req.json();

    if (!name || !email || !phone || !password) {
      return NextResponse.json(
        { error: "Please fill in all requested fields." },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await dbStore.findUserByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { error: "Email is already registered. Please log in instead." },
        { status: 400 }
      );
    }

    // Create user
    const passwordHash = hashPassword(password);
    
    // First user is automatically signed up as admin, others are normal customers
    const allUsers = await dbStore.getUsers();
    const role = allUsers.length === 0 ? "admin" : "customer";

    const user = await dbStore.createUser({
      name,
      email,
      phone,
      passwordHash,
      role
    });

    console.log(`👤 User registration succeeded: [${user.email}] as ${role}`);

    // Trigger asynchronous Welcome notification
    await queueNotification(
      { name: user.name, email: user.email, phone: user.phone },
      "WELCOME",
      {}
    );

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
    console.error("Registration endpoint error:", err);
    return NextResponse.json(
      { error: "An error occurred during registration. Details: " + err.message },
      { status: 500 }
    );
  }
}
