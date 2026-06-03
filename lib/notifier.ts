import nodemailer from "nodemailer";
import twilio from "twilio";

// In-memory global store to capture all notification logs, so admins can view them in real-time.
export interface INotificationLog {
  id: string;
  recipient: string;
  type: "Email" | "SMS" | "WhatsApp";
  subject?: string;
  body: string;
  status: "Delivered" | "Sent (Simulation Mode)" | "Failed (Missing Keys)";
  timestamp: Date;
}

if (!(global as any).notificationLogs) {
  (global as any).notificationLogs = [
    {
      id: "n1",
      recipient: "sachin@gmail.com",
      type: "Email",
      subject: "Welcome to SS Sports Arena!",
      body: "<h1>Welcome Sachin!</h1><p>Your portal registration was successful. You can now purchase Soccer and Cricket box reservations.</p>",
      status: "Sent (Simulation Mode)",
      timestamp: new Date()
    }
  ];
}

export function getNotificationLogs(): INotificationLog[] {
  return (global as any).notificationLogs;
}

export function addNotificationLog(log: Omit<INotificationLog, "id" | "timestamp">) {
  const newLog: INotificationLog = {
    ...log,
    id: "n_" + Math.random().toString(36).substr(2, 9),
    timestamp: new Date()
  };
  (global as any).notificationLogs.unshift(newLog);
}

// Lazy initialization helpers to swallow missing credential failures gracefully
let transporter: any = null;
function getTransporter() {
  if (!transporter) {
    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (host && port && user && pass) {
      transporter = nodemailer.createTransport({
        host,
        port: Number(port),
        secure: Number(port) === 465,
        auth: { user, pass }
      });
      console.log("📬 Nodemailer SMTP Service active.");
    }
  }
  return transporter;
}

let twilioClient: any = null;
function getTwilio() {
  if (!twilioClient) {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;

    if (sid && token) {
      twilioClient = twilio(sid, token);
      console.log("📲 Twilio SMS & WhatsApp client initialized.");
    }
  }
  return twilioClient;
}

// --- Notification Queue Handler ---
// Since we want standard asynchronous execution, we launch messages in safe asynchronous tasks
export async function queueNotification(
  recipient: { name: string; email: string; phone: string },
  event: "WELCOME" | "BOOKING_CONFIRMED" | "REFUND" | "BOOKING_CANCELLED",
  data: Record<string, any>
) {
  // We execute notification sending as a non-blocking floating promise
  Promise.resolve().then(async () => {
    try {
      console.log(`🚀 Dispatching event ${event} notifications to ${recipient.email} / ${recipient.phone}`);

      const mailClient = getTransporter();
      const smsClient = getTwilio();

      const templates = getTemplates(recipient.name, event, data);

      // --- 1. EMAIL NOTIFICATION ---
      let mailStatus: any = "Sent (Simulation Mode)";
      if (mailClient) {
        try {
          await mailClient.sendMail({
            from: process.env.SMTP_FROM_EMAIL || "noreply@sportsarena.com",
            to: recipient.email,
            subject: templates.email.subject,
            html: templates.email.html
          });
          mailStatus = "Delivered";
        } catch (err: any) {
          console.error("Nodemailer delivery error:", err.message);
          mailStatus = "Failed (Missing Keys)";
        }
      }
      addNotificationLog({
        recipient: recipient.email,
        type: "Email",
        subject: templates.email.subject,
        body: templates.email.html,
        status: mailStatus
      });

      // --- 2. SMS NOTIFICATION ---
      let smsStatus: any = "Sent (Simulation Mode)";
      if (smsClient && process.env.TWILIO_FROM_SMS) {
        try {
          await smsClient.messages.create({
            body: templates.sms,
            from: process.env.TWILIO_FROM_SMS,
            to: recipient.phone
          });
          smsStatus = "Delivered";
        } catch (err: any) {
          console.error("Twilio SMS delivery error:", err.message);
          smsStatus = "Failed (Missing Keys)";
        }
      }
      addNotificationLog({
        recipient: recipient.phone,
        type: "SMS",
        body: templates.sms,
        status: smsStatus
      });

      // --- 3. WHATSAPP NOTIFICATION ---
      let waStatus: any = "Sent (Simulation Mode)";
      const fromWa = process.env.TWILIO_FROM_WHATSAPP || "whatsapp:+14155238886"; // Default Twilio sandbox whatsapp number
      if (smsClient && fromWa) {
        try {
          await smsClient.messages.create({
            body: templates.whatsapp,
            from: fromWa.startsWith("whatsapp:") ? fromWa : `whatsapp:${fromWa}`,
            to: recipient.phone.startsWith("whatsapp:") ? recipient.phone : `whatsapp:${recipient.phone}`
          });
          waStatus = "Delivered";
        } catch (err: any) {
          console.error("Twilio WhatsApp delivery error:", err.message);
          waStatus = "Failed (Missing Keys)";
        }
      }
      addNotificationLog({
        recipient: recipient.phone,
        type: "WhatsApp",
        body: templates.whatsapp,
        status: waStatus
      });

    } catch (e: any) {
      console.error("Critical issue in background notification dispatch dispatcher:", e.message);
    }
  });
}

// --- Email, SMS & WhatsApp Template Builder ---
function getTemplates(name: string, event: string, data: Record<string, any>) {
  const dateStr = data.date || "N/A";
  const slotStr = data.timeSlot || "N/A";
  const amountStr = data.amount ? `₹${data.amount}` : "₹1000";
  const turfStr = data.fieldType || "Turf";
  const codeStr = data.bookingId || "SS-0000";

  switch (event) {
    case "WELCOME":
      return {
        email: {
          subject: "Welcome to SS Sports Arena ⚽🏏",
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e1e1e1; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
              <div style="background-color: #16a34a; padding: 24px; text-align: center; color: white;">
                <h1 style="margin: 0; font-size: 24px; font-weight: bold; letter-spacing: -0.05em;">SS Sports Arena</h1>
              </div>
              <div style="padding: 24px; color: #333333; line-height: 1.6;">
                <h2 style="margin-top: 0; color: #111111;">Hello ${name}!</h2>
                <p>Welcome to <strong>SS Sports Arena</strong>. Your customer account is active and verified.</p>
                <p>You can now log in to review available slots for our premium 5-a-side Soccer Turf and cricket box pitches, make instant online booking reservations, and manage your activity schedule.</p>
                <div style="text-align: center; margin: 32px 0;">
                  <a href="/login" style="background-color: #16a34a; color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; display: inline-block;">Get Booking Now</a>
                </div>
                <hr style="border: 0; border-top: 1px solid #eeeeee;" />
                <p style="font-size: 12px; color: #777777; text-align: center;">SS Sports Arena, Near Highroad Junction, Mumbai, IN.</p>
              </div>
            </div>
          `
        },
        sms: `Welcome to SS Sports Arena, ${name}! Your account is active. Book your premium soccer & cricket box slots anytime!`,
        whatsapp: `Welcome to *SS Sports Arena*, ${name}! Your account is successfully activated. Ready for action? Book your tournament slot now.`
      };

    case "BOOKING_CONFIRMED":
      return {
        email: {
          subject: `Booking Confirmed - ${codeStr} [${turfStr}]`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e1e1e1; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
              <div style="background-color: #16a34a; padding: 24px; text-align: center; color: white;">
                <h1 style="margin: 0; font-size: 24px; font-weight: bold;">Booking Secured</h1>
              </div>
              <div style="padding: 24px; color: #333333; line-height: 1.6;">
                <h2 style="margin-top: 0; color: #111111; text-align: center;">Slot Confirmed!</h2>
                <p>Hi ${name}, your booking request at <strong>SS Sports Arena</strong> is completed and confirmed.</p>
                
                <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background-color: #f9f9f9; border-radius: 6px; overflow: hidden;">
                  <tr>
                    <td style="padding: 12px; font-weight: bold; border-bottom: 1px solid #eeeeee;">Booking Code:</td>
                    <td style="padding: 12px; color: #16a34a; font-weight: bold; border-bottom: 1px solid #eeeeee;">${codeStr}</td>
                  </tr>
                  <tr>
                    <td style="padding: 12px; font-weight: bold; border-bottom: 1px solid #eeeeee;">Selected Turf:</td>
                    <td style="padding: 12px; border-bottom: 1px solid #eeeeee;">${turfStr}</td>
                  </tr>
                  <tr>
                    <td style="padding: 12px; font-weight: bold; border-bottom: 1px solid #eeeeee;">Reservation Date:</td>
                    <td style="padding: 12px; border-bottom: 1px solid #eeeeee;">${dateStr}</td>
                  </tr>
                  <tr>
                    <td style="padding: 12px; font-weight: bold; border-bottom: 1px solid #eeeeee;">Reserved Timing:</td>
                    <td style="padding: 12px; border-bottom: 1px solid #eeeeee;">${slotStr}</td>
                  </tr>
                  <tr>
                    <td style="padding: 12px; font-weight: bold;">Amount Paid:</td>
                    <td style="padding: 12px; font-weight: bold;">${amountStr} (${data.paymentMethod || "Online"})</td>
                  </tr>
                </table>

                <p>Please arrive 10 minutes prior to your slot to warm up. Play hard, play fair!</p>
                <hr style="border: 0; border-top: 1px solid #eeeeee;" />
                <p style="font-size: 12px; color: #777777; text-align: center;">Need to cancel or reschedule? Navigate to your User Dashboard.</p>
              </div>
            </div>
          `
        },
        sms: `SS Sports Arena: Booking confirmed! ID: ${codeStr}. ${turfStr} turf on ${dateStr} at ${slotStr}. Paid: ${amountStr}. See you at the arena!`,
        whatsapp: `✅ *SS Sports Arena: Booking Confirmed!*\n\n• *Booking ID*: ${codeStr}\n• *Turf Type*: ${turfStr}\n• *Date*: ${dateStr}\n• *Time Slot*: ${slotStr}\n• *Receipt Total*: ${amountStr}\n\nGear up, play hard! See you at the pitch.`
      };

    case "REFUND":
      return {
        email: {
          subject: `Refund Processed - ${codeStr}`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e1e1e1; border-radius: 8px; overflow: hidden;">
              <div style="background-color: #dc2626; padding: 24px; text-align: center; color: white;">
                <h1 style="margin: 0; font-size: 24px; font-weight: bold;">Refund Processed</h1>
              </div>
              <div style="padding: 24px; color: #333333; line-height: 1.6;">
                <h2>Hello ${name},</h2>
                <p>We wish to inform you that a refund of <strong>${amountStr}</strong> has been successfully initiated for your booking reference <strong>${codeStr}</strong>.</p>
                <p>The money will be credited back to your original payment resource within 5-7 working days as per bank settlements.</p>
                <p>We apologize for any inconvenience caused.</p>
              </div>
            </div>
          `
        },
        sms: `SS Sports Arena: Refund initiated for Booking ${codeStr} of amount ${amountStr}. Will reflect in 5-7 bank days.`,
        whatsapp: `💸 *SS Sports Arena Refund Alert*\n\nYour refund of *${amountStr}* for booking *${codeStr}* is initiated and approved. Expect credit in 5-7 standard banking days.`
      };

    case "BOOKING_CANCELLED":
      return {
        email: {
          subject: `Booking Cancelled - ${codeStr}`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e1e1e1; border-radius: 8px; overflow: hidden;">
              <div style="background-color: #7f1d1d; padding: 24px; text-align: center; color: white;">
                <h1 style="margin: 0; font-size: 24px; font-weight: bold;">Reservation Cancelled</h1>
              </div>
              <div style="padding: 24px; color: #333333; line-height: 1.6;">
                <h2>Hello ${name},</h2>
                <p>Your slot reservation with code <strong>${codeStr}</strong> for ${turfStr} has been successfully cancelled.</p>
                <p>Payment status is updated to Refunded. If you have any further questions, please contact the arena manager support team.</p>
              </div>
            </div>
          `
        },
        sms: `SS Sports Arena: Booking ${codeStr} has been successfully cancelled. Status updated.`,
        whatsapp: `🚫 *SS Sports Arena Cancellation Notice*\n\nYour slot booking *${codeStr}* has been marked as cancelled. Any refund has been queue-logged.`
      };

    default:
      return {
        email: { subject: "SS Sports Arena Notification", html: `<p>Update for ${name}</p>` },
        sms: `SS Sports Arena notification update.`,
        whatsapp: `SS Sports Arena update notice detailed.`
      };
  }
}
