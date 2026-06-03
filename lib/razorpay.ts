import Razorpay from "razorpay";
import crypto from "crypto";

let razorpayClient: any = null;

export function getRazorpayClient() {
  if (!razorpayClient) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (keyId && keySecret) {
      razorpayClient = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });
      console.log("💳 Razorpay production client initialized successfully.");
    } else {
      console.warn("⚠️ Razorpay KEY_ID/KEY_SECRET are missing. Using high-fidelity local payment simulation checkout.");
    }
  }
  return razorpayClient;
}

// HMAC payment verification
export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    // In Mock simulation mode, allow custom mock signatures containing 'mock_signature'
    if (signature.includes("mock_signature") || orderId.startsWith("mock_order")) {
      return true;
    }
    return false;
  }

  try {
    const hmac = crypto.createHmac("sha256", secret);
    hmac.update(orderId + "|" + paymentId);
    const generatedSignature = hmac.digest("hex");
    return generatedSignature === signature;
  } catch (err) {
    console.error("Error verifying signature:", err);
    return false;
  }
}
