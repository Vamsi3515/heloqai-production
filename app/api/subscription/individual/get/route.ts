import { db } from "@/firebase/admin";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function GET() {
  const { userId, sessionClaims } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

    const metadata = sessionClaims?.metadata as any;
    const organisationId = metadata?.organisationId;

  try {
    const doc = organisationId ? await db.collection("organisations").doc(organisationId).get() : await db.collection("users").doc(userId).get();
    if (!doc.exists) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      subscription: doc.data()!.activePlan,
      usage: doc.data()!.usage,
      role: doc.data()!.role,
      isSubscribed: doc.data()!.isSubscribed
    });
  } catch (error) {
    console.error("Error fetching subscription:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}