import { db } from "@/firebase/admin";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { uid, conversationId, feedback, companyName } = await req.json();

    if (!uid || !conversationId || !feedback || !companyName) {
      return new Response(
        JSON.stringify({ success: false, message: "Missing uid, conversationId, feedback, or companyName." }),
        { status: 400 }
      );
    }

    const conversationRef = db
      .collection("users")
      .doc(uid)
      .collection("conversations")
      .doc(conversationId);

    const feedbackRef = conversationRef
      .collection("feedback")
      .doc(companyName);

    await feedbackRef.set({
      feedback: feedback,
      createdAt: new Date(),
    });

    const decodedCompanyName = decodeURIComponent(companyName);

    await conversationRef.update({
      [`companies.${decodedCompanyName}.attempted`]: true,
    });

    return new Response(JSON.stringify({ success: true, conversationId }), { status: 200 });
  } catch (error: any) {
    console.error("Error saving feedback to Firestore:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || "Internal server error." }),
      { status: 500 }
    );
  }
}