import { db } from "@/firebase/admin";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest, { params }: { params: { id: string, companyName : string } }) {
  const conversationId = params.id;
  const companyName = params.companyName;

  try {
    const uid = req.headers.get("x-user-id");

    if (!uid || !conversationId) {
      return new Response(
        JSON.stringify({ success: false, message: "Missing uid or conversationId." }),
        { status: 400 }
      );
    }

    const encodedCompanyName = encodeURIComponent(companyName);

    const feedbackRef = db
      .collection("users")
      .doc(uid)
      .collection("conversations")
      .doc(conversationId)
      .collection("feedback")
      .doc(encodedCompanyName);

    const doc = await feedbackRef.get();

    if (!doc.exists) {
      return new Response(
        JSON.stringify({ success: false, message: "Feedback not found." }),
        { status: 404 }
      );
    }

    const feedback = doc.data();
    return new Response(JSON.stringify({ success: true, feedback }), { status: 200 });
  } catch (error: any) {
    console.error("Error fetching feedback from Firestore:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || "Internal server error." }),
      { status: 500 }
    );
  }
}