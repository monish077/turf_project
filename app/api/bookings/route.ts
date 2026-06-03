import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { dbStore } from "@/lib/db-store";
import { verifyToken } from "@/lib/auth";
import { getRazorpayClient } from "@/lib/razorpay";
import { queueNotification } from "@/lib/notifier";

// GET: Check availability of slots for a given date and sport field
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");
    const fieldType = searchParams.get("fieldType") as "Soccer" | "Cricket" | null;

    if (!date || !fieldType) {
      return NextResponse.json(
        { error: "Missing required parameters: date, fieldType" },
        { status: 400 }
      );
    }

    const bookings = await dbStore.getBookings();
    
    // Filter bookings on active slot conditions
    const bookedSlots = bookings
      .filter(
        (b) =>
          b.date === date &&
          b.fieldType === fieldType &&
          b.bookingStatus === "Confirmed"
      )
      .map((b) => b.timeSlot);

    return NextResponse.json({
      success: true,
      bookedSlots
    });

  } catch (err: any) {
    console.error("GET bookings availability error:", err);
    return NextResponse.json(
      { error: "Failed to fetch booking slot availability." },
      { status: 500 }
    );
  }
}

// POST: Create a slot booking
export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate user
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized. Please log in first." }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: "Session expired. Please log in again." }, { status: 401 });
    }

    const user = await dbStore.findUserById(decoded.userId);
    if (!user) {
      return NextResponse.json({ error: "User profile not found." }, { status: 401 });
    }

    const { date, timeSlot, fieldType, paymentMethod } = await req.json();

    if (!date || !timeSlot || !fieldType || !paymentMethod) {
      return NextResponse.json(
        { error: "Please specify all booking parameters: date, timeSlot, fieldType, paymentMethod." },
        { status: 400 }
      );
    }

    // 2. Double-booking slot validation check
    const existingBookings = await dbStore.getBookings();
    const isTaken = existingBookings.some(
      (b) =>
        b.date === date &&
        b.fieldType === fieldType &&
        b.timeSlot === timeSlot &&
        b.bookingStatus === "Confirmed"
    );

    if (isTaken) {
      return NextResponse.json(
        { error: "This slot is already reserved by another customer. Please select another slot." },
        { status: 400 }
      );
    }

    const amount = 1000; // SS Sports Arena price-point fixed at 1000 INR

    // 3. Handle cash / UPI immediate checkout
    if (paymentMethod === "Cash" || paymentMethod === "UPI") {
      const booking = await dbStore.createBooking({
        customer: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone
        },
        fieldType,
        date,
        timeSlot,
        totalAmount: amount,
        paymentMethod,
        paymentStatus: "Pending", // Will pay on arrival
        bookingStatus: "Confirmed"
      });

      console.log(`Booking Confirmed [Cash/UPI] ID: ${booking.bookingId}`);

      // Dispatch async notifications
      await queueNotification(
        { name: user.name, email: user.email, phone: user.phone },
        "BOOKING_CONFIRMED",
        {
          bookingId: booking.bookingId,
          fieldType: booking.fieldType,
          date: booking.date,
          timeSlot: booking.timeSlot,
          amount: booking.totalAmount,
          paymentMethod: booking.paymentMethod
        }
      );

      return NextResponse.json({
        success: true,
        booking,
        requiresRazorpay: false
      });
    }

    // 4. Handle Online Payment Reservation (Razorpay Engine)
    const rzp = getRazorpayClient();
    let rzpOrderId = `mock_order_${Math.random().toString(36).substr(2, 9)}`;

    if (rzp) {
      try {
        const order = await rzp.orders.create({
          amount: amount * 100, // paise
          currency: "INR",
          receipt: `receipt_${Date.now()}`
        });
        rzpOrderId = order.id;
      } catch (err: any) {
        console.error("Razorpay Order generation failed. Falling back to reservation order simulation.", err.message);
      }
    }

    // Create a temporary "Pending" state booking transaction to secure the slot during gateway transit
    const booking = await dbStore.createBooking({
      customer: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone
      },
      fieldType,
      date,
      timeSlot,
      totalAmount: amount,
      paymentMethod: "Online",
      paymentStatus: "Pending",
      bookingStatus: "Confirmed", // Reserved so no one else can grab it while paying
      razorpayOrderId: rzpOrderId
    });

    return NextResponse.json({
      success: true,
      booking,
      requiresRazorpay: true,
      razorpayOrderId: rzpOrderId,
      amountInPaise: amount * 100,
      userPhone: user.phone,
      userName: user.name,
      userEmail: user.email,
      razorpayKey: process.env.RAZORPAY_KEY_ID || "rzp_test_MOCK_KEY_ID"
    });

  } catch (err: any) {
    console.error("POST booking trigger error:", err);
    return NextResponse.json(
      { error: "Unable to process booking order: " + err.message },
      { status: 500 }
    );
  }
}
