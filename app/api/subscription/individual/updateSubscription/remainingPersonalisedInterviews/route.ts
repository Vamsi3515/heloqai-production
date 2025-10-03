import { db } from "@/firebase/admin";
import { auth } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const headerPayload = headers();
  const userId = (await headerPayload).get("X-user-id");
  const { sessionClaims } = await auth();

  const metadata = sessionClaims?.metadata as any;
  const organisationId = metadata?.organisationId;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const payload = await req.json();
    const {
      remainingPersonalisedInterviews,
      remainingFlexiPersonalisedInterviews,
    } = payload;

    if (organisationId) {
      await db.collection("organisations").doc(organisationId).update({
        "activePlan.remainingPersonalisedInterviews":
          remainingPersonalisedInterviews,
        remainingFlexiPersonalisedInterviews:
          remainingFlexiPersonalisedInterviews,
      });
    } else {
      await db.collection("users").doc(userId).update({
        "activePlan.remainingPersonalisedInterviews":
          remainingPersonalisedInterviews,
        remainingFlexiPersonalisedInterviews:
          remainingFlexiPersonalisedInterviews,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating subscription:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
