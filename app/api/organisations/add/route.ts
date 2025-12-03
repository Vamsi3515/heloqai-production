import { NextResponse } from "next/server";
import { db } from "@/firebase/admin";
import { auth as clerkAuth } from "@clerk/nextjs/server";
import { v4 as uuidv4 } from "uuid";

import { createClerkClient } from "@clerk/backend";

const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY,
});

// Add debug logging for environment variables
console.log("Environment check:", {
  hasClerkSecret: !!process.env.CLERK_SECRET_KEY,
  hasAppUrl: !!process.env.NEXT_PUBLIC_APP_URL,
  appUrl: process.env.NEXT_PUBLIC_APP_URL,
});

// --- Business Plans Source of Truth ---
const BUSINESS_PLANS: { [key: string]: any } = {
  startup: {
    planName: "StartUp Edge",
    price: `₹${process.env.NEXT_PUBLIC_STARTUP_EDGE_MONTHLY_PRICE_INR || '9999'}/month`,
    users: 100,
    interviews: 1000,
    personalisedInterviews: 1500,
    duration: 20,
    features: {
      maxInterviews: 1000,
      maxDuration: 20,
      maxUsers: 100,
      maxPersonalisedInterviews: 1500,
      feedbackType: "full",
      includeResumeScorer: false,
      includePractice: false,
    },
  },
  growth: {
    planName: "Growth Team",
    price: `₹${process.env.NEXT_PUBLIC_GROWTH_TEAM_MONTHLY_PRICE_INR || '19999'}/month`,
    users: 200,
    interviews: 2000,
    personalisedInterviews: 2500,
    duration: 20,
    features: {
      maxInterviews: 2000,
      maxDuration: 20,
      maxUsers: 200,
      maxPersonalisedInterviews: 2500,
      feedbackType: "full",
      includeResumeScorer: false,
      includePractice: false,
    },
  },
  elite: {
    planName: "Elite Hiring Suite",
    price: `₹${process.env.NEXT_PUBLIC_ELITE_HIRING_SUITE_MONTHLY_PRICE_INR || '49999'}/month`,
    users: 500,
    interviews: 5000,
    personalisedInterviews: 6000,
    duration: 20,
    features: {
      maxInterviews: 5000,
      maxDuration: 20,
      maxUsers: 500,
      maxPersonalisedInterviews: 6000,
      feedbackType: "full",
      includeResumeScorer: true,
      includePractice: false,
    },
  },
};

export async function POST(req: Request) {
  try {
    const { userId } = await clerkAuth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { orgName, adminEmail, planType, customAmount } = await req.json();

    console.log("Received data:", {
      orgName,
      adminEmail,
      planType,
      customAmount,
    });

    if (!orgName || !adminEmail || !planType) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Generate organisation ID
    const orgId = uuidv4();

    // Plan details
    let selectedPlan: any;
    if (planType === "custom") {
      selectedPlan = {
        planName: "Custom Enterprise",
        price: customAmount,
        features: ["Custom plan features decided by admin"],
      };
    } else {
      selectedPlan = BUSINESS_PLANS[planType];
    }

    console.log("Selected Plan:", selectedPlan);

    if (!selectedPlan) {
      return NextResponse.json({ error: "Invalid plan type" }, { status: 400 });
    }

    // Firestore doc structure
    const orgRef = db.collection("organisations").doc(orgId);
    await orgRef.set({
      clerkId: userId,
      email: adminEmail,
      orgId,
      orgName,
      isSubscribed: false,
      createdBy: userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      role: "org_admin",

      activePlan: {
        type: "business",
        planId: selectedPlan.planName,
        planName: selectedPlan.planName,
        planStatus: "pending",
        pendingAmount: selectedPlan.price,
        price: selectedPlan.price,
        features: selectedPlan.features,
        remainingUsers: selectedPlan.users || null,
        remainingInterviews: selectedPlan.interviews || null,
        remainingPersonalisedInterviews:
          selectedPlan.personalisedInterviews || null,
        endDate: new Date(
          new Date().setMonth(new Date().getMonth() + 12)
        ).toISOString(),
        subscribedAt: new Date().toISOString(),
        startDate: new Date().toISOString(),
        resetDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
      },

      remainingFlexiCredits: 0,
      remainingFlexiPersonalisedInterviews: 0,
      flexiCredits: [],

      payment: [], // empty until Razorpay webhook confirms

      admin: {
        email: adminEmail,
        invitedBy: userId,
      },
    });

    console.log("Organisation created with ID:", orgId);

    // Create Clerk invitation for org admin
    let invitation = null;
    let invitationUrl = null;

    try {
      const redirectUrl = `${process.env.NEXT_PUBLIC_APP_URL_PROD || 'https://heloqai.app'}/org-onboarding?orgId=${orgId}`;
      console.log("Creating invitation with redirect URL:", redirectUrl);

      invitation = await clerkClient.invitations.createInvitation({
        emailAddress: adminEmail,
        redirectUrl: redirectUrl,
        publicMetadata: {
          role: "org_admin",
          organisationId: orgId,
        },
      });

      invitationUrl = invitation.url;
      console.log("Invitation created for admin:", adminEmail);
    } catch (clerkError: any) {
      console.error("Clerk invitation error:", {
        message: clerkError.message,
        status: clerkError.status,
        errors: clerkError.errors,
        clerkTraceId: clerkError.clerkTraceId,
      });
      
      // Don't fail the entire request if invitation fails
      // The organization is already created, just log the error
      invitationUrl = `Manual invitation needed for ${adminEmail}`;
    }

    // Return success response

    return NextResponse.json({
      message: "Organisation created with pending plan",
      orgId,
      invitationUrl: invitationUrl,
    });
  } catch (error) {
    console.error("Error creating organisation:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
