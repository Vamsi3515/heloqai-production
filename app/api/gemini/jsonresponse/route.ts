import { db } from "@/firebase/admin";
import { NextRequest } from "next/server";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: NextRequest) {
  try {
    const { uid, preferences } = await req.json();

    if (!uid || !preferences || !preferences.prompt) {
      return new Response(JSON.stringify({ success: false, message: "Missing uid or preferences or prompt." }), { status: 400 });
    }

    const conversationId = uuidv4();

    const conversationRef = db
      .collection("users")
      .doc(uid)
      .collection("conversations")
      .doc(conversationId);

    await conversationRef.set({
      ...preferences,
      createdAt: new Date(),
    });

    return new Response(JSON.stringify({ success: true, conversationId }), { status: 200 });
  } catch (error) {
    console.error("Error saving conversation to Firestore:", error);
    return new Response(JSON.stringify({ success: false, error: "Internal server error." }), { status: 500 });
  }
}