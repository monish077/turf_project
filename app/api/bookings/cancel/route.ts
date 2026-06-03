import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { dbStore } from "@/lib/db-store";
import { verifyToken } from "@/lib/auth";
import { getRazorpayClient } from "@/lib/razorpay";
import { queueNotification } from "@/lib/notifier";

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate user
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized access. Please log in first." }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: "Session expired. Please log in again." }, { status: 401 });
    }

    const { bookingId } = await req.json();
    if (!bookingId) {
      return NextResponse.json({ error: "Missing parameter: bookingId" }, { status: 400 });
    }

    const booking = await dbStore.findBookingByOrderOrId(bookingId);
    if (!booking) {
      return NextResponse.json({ error: "Booking record not found." }, { status: 404 });
    }

    // 2. Strict ownership validation check: customer can only cancel their own booking
    if (booking.customer.id !== decoded.userId) {
      return NextResponse.json(
        { error: "Access Denied. You do not own this slot reservation." },
        { status: 403 }
      );
    }

    if (booking.bookingStatus === "Cancelled") {
      return NextResponse.json({ error: "This booking is already cancelled." }, { status: 400 });
    }

    const isOnlinePaid = booking.paymentMethod === "Online" && booking.paymentStatus === "Paid";

    // 3. Initiate refund via Razorpay if applicable
    if (isOnlinePaid && booking.razorpayPaymentId) {
      const rzp = getRazorpayClient();
      if (rzp) {
        try {
          await rzp.refunds.create({
            payment_id: booking.razorpayPaymentId,
            amount: booking.totalAmount * 100 // complete refund
          });
          console.log(`✅ Automated Razorpay refund triggered for payment ID: ${booking.razorpayPaymentId}`);
        } catch (refundErr: any) {
          console.error("Razorpay customer self-refund failed:", refundErr.message);
        }
      }
    }

    // 4. Update core state
    const updated = await dbStore.updateBooking(booking.id, {
      bookingStatus: "Cancelled",
      paymentStatus: isOnlinePaid ? "Refunded" : "Failed"
    });

    if (updated) {
      console.log(`🚫 Customer self-cancelled Booking Reservation: ${updated.bookingId}`);

      // Dispatch non-blocking alerts
      await queueNotification(
        {
          name: updated.customer.name,
          email: updated.customer.email,
          phone: updated.customer.phone
        },
        isOnlinePaid ? "REFUND" : "BOOKING_CANCELLED",
        {
          bookingId: updated.bookingId,
          fieldType: updated.fieldType,
          amount: updated.totalAmount
        }
      );

      return NextResponse.json({
        success: true,
        message: "Successfully cancelled booking and released resources.",
        booking: updated
      });
    }

    return NextResponse.json({ error: "Failed to process cancellation state." }, { status: 500 });

  } catch (err: any) {
    console.error("POST booking self-cancel error:", err);
    return NextResponse.json({ error: "Cancellation failed: " + err.message }, { status: 500 });
  }
}
