import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { auth as clerkAuth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";

type SessionClaimsMetadata = {
  role?: string;
  organisationId?: string;
};

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: Request) {
  console.log("Received request to create Razorpay order");
  try {
    const { userId, sessionClaims } = await clerkAuth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await req.json();
    const { amount, planName, type } = payload;

    if (!amount || !planName) {
      return NextResponse.json(
        { error: "Amount and planName are required." },
        { status: 400 }
      );
    }

    const claims = sessionClaims?.metadata as SessionClaimsMetadata;

    const orgId = claims?.organisationId;
    const role = claims?.role || "user";

    console.log("User role:", role);
    console.log("User orgId:", orgId);

    let notes: Record<string, string> = { clerkId: userId, planName };
    let receiptId: string;
    // Default currency
    const currency = payload.currency || "INR";

    // For business/org-admin payments
    if (role === "org_admin" && orgId) {
      console.log("Creating order for organisation:", orgId);
      // For business/org-admin payments
      notes.paymentType = "business-one-time";
      notes.orgId = orgId;
      receiptId = `rcpt_org_${orgId.slice(0, 8)}_${Date.now()}`;
    } else {
      console.log("Creating order for individual user:", userId);
      // For individual user payments
      notes.paymentType = "one-time";
      receiptId = `rcpt_${userId.slice(-10)}_${Date.now()}`;
    }

    const options = {
      amount: amount * 100,
      currency,
      receipt: receiptId,
      notes,
    };

    const order = await razorpay.orders.create(options);
    return NextResponse.json({ orderId: order.id, amount: order.amount });
  } catch (error) {
    console.error("Razorpay create order failed:", error);
    const razorpayError = error as any;
    return NextResponse.json(
      { error: razorpayError.error?.description || "Failed to create order." },
      { status: 500 }
    );
  }
}
