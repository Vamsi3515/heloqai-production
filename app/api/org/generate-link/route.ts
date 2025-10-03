import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";

export async function POST(req: Request) {
  try {
    const { userId, sessionClaims } = await auth.protect();

    if (!userId) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    
    const metadata = sessionClaims?.metadata as { organisationId?: string; role?: string } | undefined;
    const orgId = metadata?.organisationId;
    const role = metadata?.role || null;
    // 1. Verify user is an authenticated org admin
    if (!orgId || role !== 'org_admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { allowedDomains } = await req.json();

    // 2. Construct the sharable link
    const joinLink = `${process.env.NEXT_PUBLIC_APP_URL_PROD}/join/${orgId}`;

    // 3. Save the link and allowed domains to the organisation's document
    const orgRef = db.collection("organisations").doc(orgId);
    await orgRef.update({
      joinLink: joinLink,
      allowedDomains: allowedDomains || [], // Store domains as an array
    });

    // 4. Return the generated link
    return NextResponse.json({ joinLink });

  } catch (error) {
    console.error("Error generating invite link:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}