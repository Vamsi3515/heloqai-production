import { db } from "@/firebase/admin";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { params } = context;
  const { id: conversationId } = await params;

  const searchParams = new URL(request.url).searchParams;
  const userId = searchParams.get("userId");

  if (!userId || !conversationId) {
    return NextResponse.json({ error: "Missing userId or conversationId" }, { status: 400 });
  }

  try {
    const docRef = db.doc(`users/${userId}/conversations/${conversationId}`);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    return NextResponse.json({ data: docSnap.data() });
  } catch (error) {
    console.error("Error fetching conversation:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}