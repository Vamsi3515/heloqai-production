import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";

// --- Individual Plans ---
const INDIVIDUAL_PLANS: Record<string, any> = {
  Flexi: { planName: "Flexi", type: "individual", interviews: 1, duration: 10, maxPersonalisedInterviews: 1, feedback: "full" },
  Learner: { planName: "Learner", type: "individual", interviews: 10, duration: 20, maxPersonalisedInterviews: 15, feedback: "detailed" },
  Pro: { planName: "Pro", type: "individual", interviews: 30, duration: 45, maxPersonalisedInterviews: 40, feedback: "complete", includeResumeScorer: true, includeHDVoice: true },
};

// --- Business Plans (for org-admin and subscription) ---
const BUSINESS_PLANS: Record<string, any> = {
  [process.env.YOUR_BUSINESS_STARTUP_PLAN_ID!]: { planName: "StartUp Edge" },
  [process.env.YOUR_BUSINESS_GROWTH_PLAN_ID!]: { planName: "Growth Team" },
  [process.env.YOUR_BUSINESS_ELITE_PLAN_ID!]: { planName: "Elite Hiring Suite" },
};

export async function POST(req: Request) {
  console.log("Received Razorpay webhook");
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET!;
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature");

  const generatedSignature = crypto.createHmac("sha256", secret).update(body).digest("hex");
  if (generatedSignature !== signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(body);
  const eventType = event.event;

  try {
    if (event.event === "payment.captured") {
      const payment = event.payload.payment.entity;
      const notes = payment.notes;
      const paymentType = notes.paymentType;

      // --- A: Handles ONE-TIME PAYMENTS for ORGANISATIONS ---
      if (paymentType === "business-one-time") {
        const { orgId } = notes;
        if (!orgId) throw new Error("Webhook Error: Missing orgId for business payment.");

        const orgRef = db.collection("organisations").doc(orgId);
        await orgRef.update({
          "activePlan.planStatus": "active",
          "activePlan.pendingAmount": 0,
          "activePlan.startDate": new Date().toISOString(),
          "activePlan.endDate": new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          payment: FieldValue.arrayUnion({
            planName: notes.planName || "Business Plan",
            amount: payment.amount / 100,
            currency: payment.currency,
            status: "Paid",
            razorpayPaymentId: payment.id,
            purchasedAt: new Date(payment.created_at * 1000).toISOString(),
          }),
          updatedAt: new Date().toISOString(),
        });
        console.log(`🎉 Business plan activated for org ${orgId}`);
      }
      
      // --- B: Handles ONE-TIME PAYMENTS for INDIVIDUALS ---
      else if (paymentType === "one-time") {
        const { clerkId: userId, planName } = notes;
        const planInfo = INDIVIDUAL_PLANS[planName];
        if (!userId || !planInfo) {
          throw new Error(`Invalid payment notes for individual plan.`);
        }
        
        const userRef = db.collection("users").doc(userId);
        
        if (planName === "Flexi") {
        const userDoc = await userRef.get();
        const currentData = userDoc.data()!;
        const newCredit = {
          id: payment.id,
          purchasedAt: new Date().toISOString(),
          expiry: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
          status: "active",
        };

        await userRef.update({
          remainingFlexiCredits: (currentData.remainingFlexiCredits || 0) + 1,
          remainingFlexiPersonalisedInterviews: (currentData.remainingFlexiPersonalisedInterviews || 0) + 1,
          flexiCredits: [...(currentData.flexiCredits || []), newCredit],
          payment: FieldValue.arrayUnion({
            planId: "flexi",
            planName,
            amount: payment.amount / 100,
            currency: payment.currency,
            status: payment.status,
            razorpayPaymentId: payment.id,
            purchasedAt: new Date(payment.created_at * 1000).toISOString(),
            expiry: newCredit.expiry,
          }),
          updatedAt: new Date().toISOString(),
        });
      } else {
        const newActivePlan = {
          type: "individual",
          planId: planName.toLowerCase(),
          planName: planInfo.planName,
          planStatus: "active",
          price: payment.amount / 100,
          features: {
            maxInterviews: planInfo.interviews,
            maxDuration: planInfo.duration,
            maxPersonalisedInterviews: planInfo.maxPersonalisedInterviews,
            feedbackType: planInfo.feedback,
            includeResumeScorer: planInfo.includeResumeScorer || false,
            includeHDVoice: planInfo.includeHDVoice || false,
          },
          remainingInterviews: planInfo.interviews,
          remainingPersonalisedInterviews: planInfo.maxPersonalisedInterviews,
          resetDate: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString(),
          subscribedAt: new Date().toISOString(),
          endDate: new Date(
          new Date().setMonth(new Date().getMonth() + 12)
        ).toISOString(),
        };
        await userRef.update({
          isSubscribed: true,
          activePlan: newActivePlan,
          "payment.lastPaymentId": payment.id,
          "payment.status": "paid",
          updatedAt: new Date().toISOString(),
        });
      }
    

        console.log(`Individual plan processed for user: ${userId}`);
      }
    }
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }

  return NextResponse.json({ status: "ok" });
}