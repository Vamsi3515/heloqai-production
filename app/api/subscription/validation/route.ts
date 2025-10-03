import { db } from "@/firebase/admin";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
     const { sessionClaims } = await auth();
    const { userId, orgId } = await req.json();
    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    let updates: any = {};
    const now = new Date();

    // --- LOGIC FOR ORGANISATION USERS ---
    if (orgId) {
      const orgRef = db.collection("organisations").doc(orgId);
      const orgDoc = await orgRef.get();
      if (!orgDoc.exists) {
        return NextResponse.json(
          { error: "Organisation not found" },
          { status: 404 }
        );
      }
      const orgData = orgDoc.data()!;

      // Check if the organisation's plan has expired
      if (orgData.activePlan?.resetDate) {
        const resetDate = new Date(orgData.activePlan.resetDate);
        if (resetDate < now && orgData.activePlan.planStatus === "active") {
          updates["activePlan.planStatus"] = "expired";
          updates["isSubscribed"] = false;
        }
      }

      if (Object.keys(updates).length > 0) {
        updates["updatedAt"] = now.toISOString();
        await orgRef.update(updates);
      }

      // Always return a response for organisation branch
      return NextResponse.json({
        success: true,
        updates,
      });
    } else {
      // --- LOGIC FOR INDIVIDUAL USERS ---

      const userRef = db.collection("users").doc(userId);
      const userDoc = await userRef.get();
      if (!userDoc.exists) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      const userData = userDoc.data();

      if (userData?.activePlan?.resetDate) {
        const resetDate = new Date(userData.activePlan.resetDate);
        if (resetDate < now) {
          updates["activePlan.remainingInterviews"] = 0;
          updates["activePlan.remainingPersonalisedInterviews"] = 0;
          updates["activePlan.planStatus"] = "expired";
          updates["isSubscribed"] = false;
        }
      }

      // --- Handle flexi credits expiry ---
      if (userData?.flexiCredits?.length > 0) {
        const validCredits = userData?.flexiCredits.filter(
          (c: any) => new Date(c.expiry) > now && c.status === "active"
        );

        if (validCredits.length !== userData?.flexiCredits.length) {
          updates["flexiCredits"] = validCredits;
          updates["remainingFlexiCredits"] = validCredits.length;

          const remainingFlexiPersonalised = validCredits.filter(
            (c: any) => c.type === "personalised"
          ).length;
          updates["remainingFlexiPersonalisedInterviews"] =
            remainingFlexiPersonalised;

        }
      }

      if (Object.keys(updates).length > 0) {
        updates["updatedAt"] = now.toISOString();
        await userRef.update(updates);
      }

      return NextResponse.json({
        success: true,
        updates,
      });
    }
  } catch (error) {
    console.error("validateSubscription error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}