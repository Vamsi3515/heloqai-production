import { auth, db } from "@/firebase/admin";
import { Webhook } from "svix";
import { headers } from "next/headers";
import { WebhookEvent } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;
  console.log("CLERK_WEBHOOK_SECRET:", WEBHOOK_SECRET);
  if (!WEBHOOK_SECRET) {
    throw new Error("Missing CLERK_WEBHOOK_SECRET in environment variables");
  }

  const headerPayload = headers();
  const svix_id = (await headerPayload).get("svix-id");
  const svix_timestamp = (await headerPayload).get("svix-timestamp");
  const svix_signature = (await headerPayload).get("svix-signature");

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response("Missing Svix headers", { status: 400 });
  }

  const payload = await req.json();
  const body = JSON.stringify(payload);

  const wh = new Webhook(WEBHOOK_SECRET);
  let evt: WebhookEvent;

  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Error verifying webhook:", err);
    return new Response("Invalid webhook signature", { status: 400 });
  }

  if (evt.type === "user.created") {
    const { id, email_addresses, first_name, last_name, image_url } = evt.data;

    const email = email_addresses[0]?.email_address;
    if (!email) {
      return new Response("User has no email address.", { status: 400 });
    }

    // Create a corresponding user in Firebase Authentication
    try {
      await auth.getUserByEmail(email);
      console.log(`Webhook: Firebase user with email ${email} already exists. Skipping creation.`);
    } catch (error: any) {
      // If user is not found, create them.
      if (error.code === 'auth/user-not-found') {
        console.log(`Webhook: Creating new Firebase user for ${email}`);
        await auth.createUser({
          uid: id,
          email: email,
          displayName: `${first_name || ""} ${last_name || ""}`.trim(),
          photoURL: image_url || undefined,
        });
      } else {
        // For any other errors, log it and return an error response
        console.error("Error checking/creating Firebase user:", error);
        return new Response(`Error handling Firebase user: ${error.message}`, { status: 500 });
      }
    }

    const userRef = db.collection("users").doc(id);
    const docSnap = await userRef.get();

    if (!docSnap.exists) {
      await userRef.set({
        clerkId: id,
        email: email_addresses[0]?.email_address || "",
        firstName: first_name || "",
        lastName: last_name || "",
        imageUrl: image_url || "",
        isSubscribed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        role: "user",

        activePlan: {
          type: "individual",
          planId: "kickstarter",
          planName: "Kickstarter",
          planStatus: "active", //|| expired
          price: 0,
          features: {
            maxInterviews: 1,
            maxDuration: 3,
            maxPersonalisedInterviews: 2,
            feedbackType: "basic",
            includeResumeScorer: false,
            includePractice: false,
          },
          remainingInterviews: 1,
          remainingPersonalisedInterviews: 2,
          resetDate: new Date(
            new Date().setMonth(new Date().getMonth() + 12)
          ).toISOString(),
          subscribedAt: new Date().toISOString(),
        },

        // start empty at signup
        remainingFlexiCredits: 0,
        remainingFlexiPersonalisedInterviews: 0,
        flexiCredits: [],

        usage: {
          interviewsUsed: 0,
          totalMinutesUsed: 0,
          lastInterviewAt: "",
        },

        payment: [],
      });
    }
  }

  return new Response("", { status: 200 });
}
