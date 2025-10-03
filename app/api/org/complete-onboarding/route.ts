import { db } from "@/firebase/admin";
import { auth } from "@clerk/nextjs/server";
import { clerkClient } from "@clerk/clerk-sdk-node"; // Correct import for clerkClient
import { getAuth } from "firebase-admin/auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  console.log("Received request to complete onboarding");
  try {
    const { userId } = await auth();
    const { orgId } = await req.json();

    if (!userId || !orgId) {
      return new Response("Unauthorized", { status: 401 });
    }

    // --- FIX #1: VERIFY THE ORGANISATION EXISTS FIRST ---
    const orgRef = db.collection("organisations").doc(orgId);
    const orgDoc = await orgRef.get();
    if (!orgDoc.exists) {
        return new Response("Organisation not found. Please contact your administrator.", { status: 404 });
    }

    // --- Manually set the Clerk publicMetadata ---
    await clerkClient.users.updateUserMetadata(userId, {
        publicMetadata: {
            role: 'org_admin',
            organisationId: orgId,
        }
    });
    console.log(`Successfully set Clerk metadata for user ${userId}`);

    // --- Sync Firebase Auth user ---
    const user = await clerkClient.users.getUser(userId);
    const email = user.emailAddresses[0]?.emailAddress;
    if (!email) { return new Response("Missing Clerk user email", { status: 400 }); }
    
    const authInstance = getAuth();
    try {
      await authInstance.getUser(userId);
    } catch {
      await authInstance.createUser({ uid: userId, email });
    }
    await authInstance.setCustomUserClaims(userId, {
      organisationId: orgId,
      role: 'org_admin',
    });
    console.log(`Successfully synced Firebase Auth user ${userId}`);

    // --- FIX #2: REMOVED UNNECESSARY CODE ---
    // The lines that fetched all organisations have been removed for efficiency.

    // --- Now we can safely update the document ---
    await orgRef.update({
      "admin.clerkId": userId, // Set the clerkId for the admin
    });

    return new Response("Onboarding completed", { status: 200 });

  } catch (error) {
    console.error("Error completing onboarding:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}