import { NextRequest, NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { queueNotification } from "@/lib/notifier";

export async function POST(req: NextRequest) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing Razorpay verification credentials: order_id, payment_id, signature." },
        { status: 400 }
      );
    }

    // Crytographically confirm signature match
    const isValid = verifyRazorpaySignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValid) {
      console.warn(`🛑 Fraud Warning: Invalid signature received for transaction verify: ${razorpay_order_id}`);
      return NextResponse.json(
        { error: "Payment verification failed. Invalid transaction signature." },
        { status: 400 }
      );
    }

    // Find our matching record
    let booking = await dbStore.findBookingByOrderOrId(razorpay_order_id);
    if (!booking && bookingId) {
      booking = await dbStore.findBookingByOrderOrId(bookingId);
    }

    if (!booking) {
      return NextResponse.json(
        { error: "Referenced turf slot lease booking record not found." },
        { status: 404 }
      );
    }

    // Upgrade slot lease status in database
    const updated = await dbStore.updateBooking(booking.id, {
      paymentStatus: "Paid",
      razorpayPaymentId: razorpay_payment_id
    });

    if (updated) {
      console.log(`💳 Payment successfully verified for Booking ${updated.bookingId}`);

      // Dispatch async booking confirmation notifications
      await queueNotification(
        {
          name: updated.customer.name,
          email: updated.customer.email,
          phone: updated.customer.phone
        },
        "BOOKING_CONFIRMED",
        {
          bookingId: updated.bookingId,
          fieldType: updated.fieldType,
          date: updated.date,
          timeSlot: updated.timeSlot,
          amount: updated.totalAmount,
          paymentMethod: updated.paymentMethod
        }
      );

      return NextResponse.json({
        success: true,
        message: "Payment successfully verified and booking slot finalized.",
        booking: updated
      });
    }

    return NextResponse.json({ error: "Failed to update booking status." }, { status: 500 });

  } catch (err: any) {
    console.error("Payment confirmation error:", err);
    return NextResponse.json(
      { error: "Payment verification failed. Details: " + err.message },
      { status: 500 }
    );
  }
}
