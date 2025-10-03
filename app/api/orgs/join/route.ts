import { NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";
import { getAuth } from "firebase-admin/auth";

export async function POST(req: Request) {
  console.log("Join Org Endpoint Hit");
  try {
    // 1. Authenticate the user who just signed up
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { orgId } = await req.json();
    if (!orgId) {
      return NextResponse.json(
        { error: "Organisation ID is required" },
        { status: 400 }
      );
    }

    // 2. Fetch organisation details to check for allowed domains
    const orgRef = db.collection("organisations").doc(orgId);
    const orgDoc = await orgRef.get();
    
    if (!orgDoc.exists) {
      return NextResponse.json(
        { error: "Organisation not found" },
        { status: 404 }
      );
    }
    const orgData = orgDoc.data()!;
    const maxUsers = orgData.activePlan?.maxUsers;

    if (typeof maxUsers === 'number' && maxUsers > 0) {
      const usersSnapshot = await db.collection('users').where('orgId', '==', orgId).count().get();
      const currentUserCount = usersSnapshot.data().count;

      if (currentUserCount >= maxUsers) {
        return NextResponse.json(
          { error: "This organisation has reached its maximum user limit. Please contact the administrator." },
          { status: 403 }
        );
      }
    }

    const clerk = await clerkClient();
    const user = await clerk.users.getUser(userId);
    const userEmail = user.emailAddresses[0]?.emailAddress;

    if (!userEmail) {
      return NextResponse.json(
        { error: "User email not found" },
        { status: 400 }
      );
    }

    // 3. (Optional but Recommended) Validate user's email domain
    if (orgData.allowedDomains && orgData.allowedDomains.length > 0) {
      const userDomain = userEmail.split("@")[1];
      if (!orgData.allowedDomains.includes(userDomain)) {
        return NextResponse.json(
          {
            error:
              "Your email domain is not permitted to join this organisation.",
          },
          { status: 403 }
        );
      }
    }

    // 4. Create the corresponding Firebase Auth user (CRITICAL STEP)
    const authInstance = getAuth();
    try {
      await authInstance.getUser(userId);
    } catch (error: any) {
      if (error.code === "auth/user-not-found") {
        await authInstance.createUser({
          uid: userId,
          email: userEmail,
          displayName: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
        });
      } else {
        throw error;
      }
    }

    // 5. Update the user's Clerk metadata
    await clerk.users.updateUserMetadata(userId, {
      publicMetadata: {
        role: "student",
        organisationId: orgId,
      },
    });

    // 6. Create the user document in your Firestore 'users' collection
    const userDocRef = db.collection("users").doc(userId);
    await userDocRef.set(
      {
        // Existing details
        userId: userId,
        orgId: orgId,
        email: userEmail,
        firstName: user.firstName,
        lastName: user.lastName,
        role: "student",
        createdAt: new Date().toISOString(),

        // --- YOUR REQUESTED CHANGES ---
        type: "org_user", // Add your new type field here

        // Add a default "activePlan" for the new user
        isSubscribed: true, // Set their subscription status
        activePlan: {
          planId: "organisation_member",
          planName: "Organisation Member",
          planStatus: "active",
          price: 0,
          // Set their limits based on the organisation's plan if needed
          remainingInterviews: 0, // Example value
          remainingPersonalisedInterviews: 0, // Example value
          subscribedAt: new Date().toISOString(),
          resetDate: new Date(
            new Date().setMonth(new Date().getMonth() + 1)
          ).toISOString(), // e.g., resets in 1 month
        },
        // Initialize other fields as needed
        payment: [],
        flexiCredits: [],
      },
      { merge: true }
    ); // Using { merge: true } is good practice

    return NextResponse.json({
      success: true,
      message: "Successfully joined organisation.",
    });
  } catch (error) {
    console.error("Error joining organisation:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
