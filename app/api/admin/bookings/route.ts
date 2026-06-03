import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { dbStore } from "@/lib/db-store";
import { verifyToken } from "@/lib/auth";
import { getRazorpayClient } from "@/lib/razorpay";
import { queueNotification } from "@/lib/notifier";

// Secure Admin Role Check
async function checkAdminAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;

  const decoded = verifyToken(token);
  if (!decoded || decoded.role !== "admin") return null;

  return decoded;
}

// GET: ADMIN BOOKINGS DIRECTORY LISTING
export async function GET(req: NextRequest) {
  try {
    const admin = await checkAdminAuth();
    if (!admin) {
      return NextResponse.json({ error: "Access Forbidden. Administrative login required." }, { status: 403 });
    }

    const bookings = await dbStore.getBookings();
    return NextResponse.json({ success: true, bookings });

  } catch (err: any) {
    console.error("GET admin bookings error:", err);
    return NextResponse.json({ error: "Failed to list administrative bookings." }, { status: 500 });
  }
}

// POST: ADMIN PROCESS CANCELLATION / REFUND FLOW
export async function POST(req: NextRequest) {
  try {
    const admin = await checkAdminAuth();
    if (!admin) {
      return NextResponse.json({ error: "Access Forbidden. Administrative login required." }, { status: 403 });
    }

    const { bookingId, action } = await req.json(); // action = 'cancel' or 'complete'
    if (!bookingId || !action) {
      return NextResponse.json({ error: "Missing parameters: bookingId, action" }, { status: 400 });
    }

    const booking = await dbStore.findBookingByOrderOrId(bookingId);
    if (!booking) {
      return NextResponse.json({ error: "Booking record not found." }, { status: 404 });
    }

    if (action === "cancel") {
      const isOnlinePaid = booking.paymentMethod === "Online" && booking.paymentStatus === "Paid";
      
      // Attempt Razorpay refund API if production keys are set and it was paid online
      if (isOnlinePaid && booking.razorpayPaymentId) {
        const rzp = getRazorpayClient();
        if (rzp) {
          try {
            await rzp.refunds.create({
              payment_id: booking.razorpayPaymentId,
              amount: booking.totalAmount * 100 // Refund complete amount (paise)
            });
            console.log(`✅ Razorpay refund approved for payment: ${booking.razorpayPaymentId}`);
          } catch (refundErr: any) {
            console.error("Razorpay refund API failed (continuing state cancellations):", refundErr.message);
          }
        }
      }

      const updated = await dbStore.updateBooking(booking.id, {
        bookingStatus: "Cancelled",
        paymentStatus: isOnlinePaid ? "Refunded" : "Failed"
      });

      if (updated) {
        console.log(`🚫 Admin cancelled reservation Booking: ${updated.bookingId}`);

        // Dispatch alert notifications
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

        return NextResponse.json({ success: true, booking: updated });
      }
    } else if (action === "complete") {
      const updated = await dbStore.updateBooking(booking.id, {
        bookingStatus: "Completed",
        paymentStatus: "Paid" // Ensure payment is marked as closed on manual completion
      });
      if (updated) {
        return NextResponse.json({ success: true, booking: updated });
      }
    }

    return NextResponse.json({ error: "Action processing failed." }, { status: 500 });

  } catch (err: any) {
    console.error("Admin action route error:", err);
    return NextResponse.json({ error: "Failed to execute administrative booking action: " + err.message }, { status: 500 });
  }
}
